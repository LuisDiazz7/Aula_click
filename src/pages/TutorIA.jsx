import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { tutorResponse } from '../services/tutorService'
import {
  asegurarConversacionActiva,
  cargarMensajes,
  listarConversaciones,
  eliminarConversacion as eliminarConversacionDB,
} from '../services/conversacionService'
import ParticleAgent from '../components/tutor/ParticleAgent'
import TutorHistorial from '../components/tutor/TutorHistorial'
import TutorComposer from '../components/tutor/TutorComposer'
import { IconArrowLeft, IconClock, IconPlus } from '../utils/icons'
import { callar, hablar, puedeHablar } from '../utils/voz'
import '../styles/tutor-inmersivo.css'

const SUGERENCIAS = [
  'Explícame un ejercicio',
  'No entiendo un concepto',
  'Ayúdame con Matemáticas',
  'Quiero estudiar para una prueba',
]

const ASIGNATURAS = ['Matemáticas', 'Lenguaje', 'Inglés', 'Ciencias', 'Historia']

const ESTADOS = {
  idle: 'En línea',
  listening: 'Te está leyendo…',
  voice: 'Te está escuchando…',
  thinking: 'Pensando…',
  speaking: 'Respondiendo…',
  error: 'Sin conexión',
}

const CLAVE_MODO = 'aula-click:tutor-modo'

function modoGuardado() {
  try {
    return localStorage.getItem(CLAVE_MODO) === 'voz' ? 'voz' : 'texto'
  } catch {
    return 'texto'
  }
}

let siguienteId = 1

export default function TutorIA() {
  const { perfil } = useAuth()
  const [mensajes, setMensajes] = useState([])
  const [conversaciones, setConversaciones] = useState([])
  const [pensando, setPensando] = useState(false)
  const [cargando, setCargando] = useState(true)
  const [cargandoLista, setCargandoLista] = useState(true)
  const [errorChat, setErrorChat] = useState('')
  const [conversacion, setConversacion] = useState(null)
  const [asignatura, setAsignatura] = useState('')
  const [historialAbierto, setHistorialAbierto] = useState(false)
  const [modo, setModo] = useState(modoGuardado)
  const [escribiendo, setEscribiendo] = useState(false)
  const [dictando, setDictando] = useState(false)
  const [hablando, setHablando] = useState(false)
  const [leyendoId, setLeyendoId] = useState(null)
  const [onda, setOnda] = useState(0)
  const finRef = useRef(null)
  const pausaRef = useRef(0)
  const iniciadoRef = useRef(null)
  const montadoRef = useRef(false)

  const nivel = perfil?.cursos?.nombre || ''
  const curso = nivel || 'Sin curso'
  const nombre = perfil?.nombre?.split(' ')[0] || ''
  const vacio = mensajes.length === 0 && !pensando && !cargando
  const estadoAgente = errorChat
    ? 'error'
    : dictando
      ? 'voice'
      : pensando
        ? 'thinking'
        : hablando
          ? 'speaking'
          : escribiendo
            ? 'listening'
            : 'idle'

  // Pantalla completa: la página de atrás no se desplaza, y al salir se calla.
  useEffect(() => {
    document.body.classList.add('ti-abierto')
    return () => {
      document.body.classList.remove('ti-abierto')
      clearTimeout(pausaRef.current)
      callar()
    }
  }, [])

  function cambiarModo(nuevo) {
    setModo(nuevo)
    try {
      localStorage.setItem(CLAVE_MODO, nuevo)
    } catch {
      // sin almacenamiento: el modo dura lo que la visita
    }
    if (nuevo === 'texto') callar()
  }

  /** Lee un mensaje en voz alta; la figura habla mientras dura. */
  function leer(mensaje) {
    if (leyendoId === mensaje.id) {
      callar()
      return
    }
    clearTimeout(pausaRef.current)
    hablar(mensaje.texto, {
      alEmpezar: () => {
        setHablando(true)
        setLeyendoId(mensaje.id)
      },
      alTerminar: () => {
        setHablando(false)
        setLeyendoId((actual) => (actual === mensaje.id ? null : actual))
      },
    })
  }

  // Saludo en voz alta al entrar: "Hola, <nombre>. ¿Qué quieres aprender hoy?"
  function saludar() {
    if (!montadoRef.current) return
    const saludo = `${nombre ? `Hola, ${nombre}.` : 'Hola.'} ¿Qué quieres aprender hoy?`
    clearTimeout(pausaRef.current)
    hablar(saludo, {
      alEmpezar: () => setHablando(true),
      alTerminar: () => setHablando(false),
    })
  }

  useEffect(() => {
    montadoRef.current = true
    return () => {
      montadoRef.current = false
    }
  }, [])

  function alEscribir(texto) {
    setEscribiendo(texto.trim().length > 0)
    if (texto) setOnda((n) => n + 1)
  }

  const refrescarLista = useCallback(async () => {
    setCargandoLista(true)
    const { data, error } = await listarConversaciones()
    if (error) console.error('Error al listar conversaciones:', error)
    setConversaciones(data || [])
    setCargandoLista(false)
  }, [])

  const inicializar = useCallback(
    async (forzarNueva = false) => {
      setCargando(true)
      setErrorChat('')

      const { data: conv, error } = await asegurarConversacionActiva({ nivel, forzarNueva })
      if (error) {
        setErrorChat(error)
        setConversacion(null)
        setMensajes([])
        setCargando(false)
        refrescarLista()
        return
      }

      setConversacion(conv)

      const { data: guardados, error: errorMensajes } = await cargarMensajes(conv.id)
      if (errorMensajes) {
        console.error('Error al cargar los mensajes:', errorMensajes)
        setMensajes([])
      } else {
        setMensajes(guardados || [])
      }

      setAsignatura(conv.asignatura || '')
      setCargando(false)
      refrescarLista()
    },
    [nivel, refrescarLista],
  )

  useEffect(() => {
    // Una sola vez por perfil: en desarrollo React corre el efecto dos veces
    // y crearía dos conversaciones vacías.
    if (!perfil || iniciadoRef.current === perfil.id) return
    iniciadoRef.current = perfil.id
    // Cada vez que se entra al Tutor IA empieza una conversación nueva
    // (si la última quedó vacía se reutiliza). Las anteriores siguen en el historial.
    inicializar(true).then(saludar)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [perfil?.id])

  async function abrirConversacion(conv) {
    if (pensando || conv.id === conversacion?.id) {
      setHistorialAbierto(false)
      return
    }

    callar()
    setCargando(true)
    setErrorChat('')
    setPensando(false)
    setConversacion(conv)
    setAsignatura(conv.asignatura || '')
    setHistorialAbierto(false)

    const { data: guardados, error } = await cargarMensajes(conv.id)
    if (error) {
      console.error('Error al cargar los mensajes:', error)
      setMensajes([])
    } else {
      setMensajes(guardados || [])
    }
    setCargando(false)
  }

  async function eliminarConversacion(conv) {
    const titulo = conv.titulo || 'esta conversación'
    const confirmado = window.confirm(
      `¿Eliminar "${titulo}"? Se borrarán también sus mensajes y esta acción no se puede deshacer.`,
    )
    if (!confirmado) return

    const { error } = await eliminarConversacionDB(conv.id)
    if (error) {
      window.alert(`No pude eliminar la conversación: ${error}`)
      return
    }

    if (conversacion?.id === conv.id) {
      await inicializar(true)
    } else {
      await refrescarLista()
    }
  }

  async function enviar(texto) {
    const limpio = texto.trim()
    if (!limpio || pensando || !conversacion) return

    callar()
    const idConv = conversacion.id

    // Título optimista en el historial (el servidor lo confirma).
    if (!conversacion.titulo) {
      setConversacion((actual) =>
        actual?.id === idConv ? { ...actual, titulo: limpio.slice(0, 40) } : actual,
      )
      setConversaciones((actual) =>
        actual.map((c) =>
          c.id === idConv && !c.titulo ? { ...c, titulo: limpio.slice(0, 40) } : c,
        ),
      )
    }

    setMensajes((actual) => [...actual, { id: siguienteId++, rol: 'user', texto: limpio }])
    setPensando(true)

    const respuesta = await tutorResponse(limpio, {
      conversacionId: idConv,
      curso,
      asignatura,
      nivel,
    })

    const mensaje = {
      id: siguienteId++,
      rol: 'tutor',
      texto: respuesta.text,
      acciones: respuesta.actions,
    }
    setMensajes((actual) => [...actual, mensaje])
    setPensando(false)
    setOnda((n) => n + 1)

    if (modo === 'voz' && puedeHablar) {
      leer(mensaje)
    } else {
      // En modo texto la figura "habla" un momento al llegar la respuesta.
      setHablando(true)
      clearTimeout(pausaRef.current)
      pausaRef.current = setTimeout(() => setHablando(false), 2600)
    }
    refrescarLista()
  }

  function nuevaConversacion() {
    callar()
    setMensajes([])
    setPensando(false)
    setConversacion(null)
    setHistorialAbierto(false)
    inicializar(true)
  }

  useEffect(() => {
    const el = finRef.current
    if (!el) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'end' })
  }, [mensajes, pensando, cargando])

  const ultimoTutor = [...mensajes].reverse().find((m) => m.rol !== 'user')

  return (
    <div className={`ti ${vacio || errorChat || cargando ? 'ti-vacio' : 'ti-chat'}`}>
      <ParticleAgent state={estadoAgente} ripple={onda} className="ti-agente" />

      <header className="ti-top">
        <Link to="/inicio" className="ti-boton-icono" aria-label="Volver al inicio">
          <IconArrowLeft aria-hidden="true" />
        </Link>

        <div className="ti-titulo">
          <h1>Tutor IA</h1>
          <span className={`ti-estado ti-estado-${estadoAgente}`} role="status">
            <i aria-hidden="true" />
            {ESTADOS[estadoAgente]}
          </span>
        </div>

        <div className="ti-top-acciones">
          <div className="ti-modo" role="radiogroup" aria-label="Cómo te responde el tutor">
            <button
              type="button"
              role="radio"
              aria-checked={modo === 'texto'}
              className={modo === 'texto' ? 'activo' : ''}
              onClick={() => cambiarModo('texto')}
            >
              Texto
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={modo === 'voz'}
              className={modo === 'voz' ? 'activo' : ''}
              onClick={() => cambiarModo('voz')}
              disabled={!puedeHablar}
              title={puedeHablar ? 'El tutor lee sus respuestas en voz alta' : 'Tu navegador no permite voz'}
            >
              Voz
            </button>
          </div>
          <button
            type="button"
            className="ti-boton-icono"
            onClick={() => setHistorialAbierto(true)}
            aria-label="Ver conversaciones anteriores"
            title="Conversaciones"
          >
            <IconClock aria-hidden="true" />
          </button>
          <button
            type="button"
            className="ti-boton-icono"
            onClick={nuevaConversacion}
            aria-label="Nueva conversación"
            title="Nueva conversación"
          >
            <IconPlus aria-hidden="true" />
          </button>
        </div>
      </header>

      <main className="ti-conversacion" aria-label="Conversación con el Tutor IA">
        <div className="ti-columna">
          {errorChat ? (
            <div className="ti-bienvenida">
              <h2>No pude abrir tu conversación</h2>
              <p>{errorChat}</p>
            </div>
          ) : cargando ? (
            <p className="ti-nota" role="status">
              Cargando tu conversación…
            </p>
          ) : vacio ? (
            <div className="ti-bienvenida">
              <h2>{nombre ? `Hola, ${nombre}.` : 'Hola.'} ¿Qué quieres aprender hoy?</h2>
              <p>
                Pregúntame lo que quieras. Te explico paso a paso
                {modo === 'voz' ? ' y te respondo en voz alta.' : '.'}
              </p>
            </div>
          ) : (
            <>
              {mensajes.map((m) => {
                const esUsuario = m.rol === 'user'
                return (
                  <div key={m.id} className={`ti-globo ${esUsuario ? 'usuario' : 'tutor'}`}>
                    <p>{m.texto}</p>
                    {!esUsuario && (
                      <div className="ti-globo-pie">
                        {puedeHablar && (
                          <button
                            type="button"
                            className={`ti-escuchar ${leyendoId === m.id ? 'activo' : ''}`}
                            onClick={() => leer(m)}
                          >
                            {leyendoId === m.id ? 'Detener' : 'Escuchar'}
                          </button>
                        )}
                        {m === ultimoTutor &&
                          !pensando &&
                          m.acciones?.map((accion) => (
                            <button
                              key={accion}
                              type="button"
                              className="ti-accion"
                              onClick={() => enviar(accion)}
                            >
                              {accion}
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                )
              })}
              {pensando && (
                <div className="ti-globo tutor ti-pensando" role="status" aria-label="El tutor está pensando">
                  <span />
                  <span />
                  <span />
                </div>
              )}
            </>
          )}
          <div ref={finRef} />
        </div>
      </main>

      <footer className="ti-pie">
        {vacio && !errorChat && (
          <div className="ti-sugerencias">
            {SUGERENCIAS.map((s) => (
              <button key={s} type="button" className="ti-sugerencia" onClick={() => enviar(s)}>
                {s}
              </button>
            ))}
          </div>
        )}

        <TutorComposer
          onSend={enviar}
          onEscribir={alEscribir}
          onDictando={setDictando}
          autoEnviarDictado={modo === 'voz'}
          disabled={pensando || cargando || !conversacion}
        />

        <div className="ti-contexto">
          <span>{curso}</span>
          <span aria-hidden="true">·</span>
          <label htmlFor="ti-asignatura">Asignatura</label>
          <select
            id="ti-asignatura"
            value={asignatura}
            onChange={(e) => setAsignatura(e.target.value)}
          >
            <option value="">Cualquiera</option>
            {ASIGNATURAS.map((a) => (
              <option key={a} value={a}>
                {a}
              </option>
            ))}
          </select>
        </div>
      </footer>

      <TutorHistorial
        abierto={historialAbierto}
        onCerrar={() => setHistorialAbierto(false)}
        onNueva={nuevaConversacion}
        onSeleccionar={abrirConversacion}
        onEliminar={eliminarConversacion}
        conversaciones={conversaciones}
        activaId={conversacion?.id || null}
        cargando={cargandoLista}
      />
    </div>
  )
}

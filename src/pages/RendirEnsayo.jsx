import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { armarEnsayo, guardarEnsayo } from '../services/ensayoService'
import { getAsignatura } from '../services/contentService'
import { getEspecialidad } from '../services/tpService'
import { PRUEBAS_PAES, segundosSugeridos } from '../data/pruebasPaes'
import TextoLectura from '../components/TextoLectura'
import EnsayoRevision, { formatoTiempo } from '../components/EnsayoRevision'
import Loading from '../components/Loading'

const LETRAS = ['A', 'B', 'C', 'D']

export default function RendirEnsayo() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { usuarioDb } = useAuth()

  const prueba = params.get('tipo') === 'paes' && Object.hasOwn(PRUEBAS_PAES, params.get('id'))
    ? PRUEBAS_PAES[params.get('id')]
    : null
  const tipo = prueba ? 'paes' : params.get('tipo') === 'especialidad' ? 'especialidad' : 'asignatura'
  const idReferencia = prueba ? params.get('id') : Number(params.get('id'))
  const cantidad = Math.max(1, Math.min(prueba?.preguntas ?? 60, Number(params.get('n')) || 10))
  const listaIds = (nombre) => (params.get(nombre) || '').split(',').map(Number).filter((n) => n > 0)
  const temasParam = params.get('temas') || ''
  const lecturasParam = params.get('lecturas') || ''
  // Tiempo elegido en minutos (0 = sin límite). Si no viene, se usa el sugerido de la PAES sin cortar.
  const minutosElegidos = params.has('t') ? Math.max(0, Math.min(300, Number(params.get('t')) || 0)) : null

  const [titulo, setTitulo] = useState('')
  const [preguntas, setPreguntas] = useState([])
  const [respuestas, setRespuestas] = useState([])
  const [indice, setIndice] = useState(0)
  const [segundos, setSegundos] = useState(0)
  const [etapa, setEtapa] = useState('cargando') // cargando | rindiendo | confirmar | guardando | local
  const [fallo, setFallo] = useState('')
  const [errorGuardado, setErrorGuardado] = useState('')
  const [resultadoLocal, setResultadoLocal] = useState(null)
  const timer = useRef(null)

  useEffect(() => {
    ;(async () => {
      const [{ data, error }, nombre] = await Promise.all([
        armarEnsayo(tipo, idReferencia, cantidad, { temas: listaIds('temas'), lecturas: listaIds('lecturas') }),
        tipo === 'paes'
          ? PRUEBAS_PAES[idReferencia].nombre
          : tipo === 'especialidad'
            ? getEspecialidad(idReferencia).then((r) => r.data?.nombre)
            : getAsignatura(idReferencia).then((r) => r.data?.nombre),
      ])
      if (error) {
        setFallo(error)
        return
      }
      const base = tipo === 'paes'
        ? `Ensayo PAES ${nombre}`
        : `Ensayo de ${nombre || (tipo === 'especialidad' ? 'especialidad' : 'asignatura')}`
      setTitulo(temasParam || lecturasParam ? `${base} (contenidos elegidos)` : base)
      setPreguntas(data)
      setRespuestas(new Array(data.length).fill(null))
      setEtapa('rindiendo')
    })()
    // listaIds lee los mismos parámetros que temasParam y lecturasParam.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tipo, idReferencia, cantidad, temasParam, lecturasParam])

  const corriendo = etapa === 'rindiendo' || etapa === 'confirmar'
  useEffect(() => {
    if (!corriendo) return
    timer.current = setInterval(() => setSegundos((s) => s + 1), 1000)
    return () => clearInterval(timer.current)
  }, [corriendo])

  // Se acabó el tiempo elegido: el ensayo se entrega con lo respondido.
  const terminarRef = useRef(null)
  const segundosLimite = minutosElegidos > 0 ? minutosElegidos * 60 : null
  useEffect(() => {
    if (corriendo && segundosLimite && segundos >= segundosLimite) terminarRef.current?.()
  }, [corriendo, segundos, segundosLimite])

  if (fallo) {
    return (
      <div className="page">
        <nav className="breadcrumbs"><Link to="/ensayos">Ensayos</Link></nav>
        <p className="empty-state">{fallo}</p>
      </div>
    )
  }

  if (etapa === 'cargando') return <Loading text="Armando tu ensayo..." />
  if (etapa === 'guardando') return <Loading text="Guardando tus resultados..." />

  if (etapa === 'local' && resultadoLocal) {
    return (
      <div className="page">
        <nav className="breadcrumbs"><Link to="/ensayos">Ensayos</Link><span>›</span><span>{titulo}</span></nav>
        <p className="form-error">
          No pudimos guardar este ensayo ({errorGuardado}). Puedes revisarlo ahora, pero no aparecerá en tus ensayos pasados.
        </p>
        <EnsayoRevision ensayo={resultadoLocal} revelar />
      </div>
    )
  }

  const respondidas = respuestas.filter((r) => r !== null).length
  const sinResponder = preguntas.length - respondidas
  const pregunta = preguntas[indice]
  // Con tiempo elegido, el ensayo se entrega solo al terminar el tiempo; sin él, solo se avisa.
  const estricto = Boolean(segundosLimite)
  const limite = estricto
    ? segundosLimite
    : minutosElegidos === null && prueba ? segundosSugeridos(prueba, preguntas.length) : null
  const restantes = limite ? Math.max(0, limite - segundos) : null

  function marcar(letra) {
    setRespuestas((prev) => {
      const next = [...prev]
      next[indice] = next[indice] === letra ? null : letra
      return next
    })
  }

  async function terminar() {
    clearInterval(timer.current)
    const tiempo = segundos
    setEtapa('guardando')
    const res = await guardarEnsayo({
      idUsuario: usuarioDb?.id,
      tipo,
      idReferencia,
      titulo,
      preguntas,
      respuestas,
      tiempoSegundos: tiempo,
      personalizado: Boolean(temasParam || lecturasParam),
    })
    if (res.data) {
      navigate(`/ensayos/${res.data.id}`, { replace: true, state: { recienEntregado: true } })
      return
    }

    const detalle = preguntas.map((p, i) => ({
      orden: i + 1,
      enunciado: p.enunciado,
      alt_a: p.alt_a, alt_b: p.alt_b, alt_c: p.alt_c, alt_d: p.alt_d,
      respuesta_correcta: p.respuesta_correcta,
      respuesta_dada: respuestas[i],
      es_correcta: respuestas[i] === p.respuesta_correcta,
      explicacion: p.retroalimentacion,
      lecturas: p.lecturas,
    }))
    const correctas = detalle.filter((d) => d.es_correcta).length
    setResultadoLocal({
      titulo,
      prueba: tipo === 'paes' ? idReferencia : null,
      personalizado: Boolean(temasParam || lecturasParam),
      correctas,
      total_preguntas: detalle.length,
      puntaje: Math.round((correctas / detalle.length) * 100),
      tiempo_segundos: tiempo,
      ensayo_respuestas: detalle,
    })
    setErrorGuardado(res.error || 'error desconocido')
    setEtapa('local')
  }
  terminarRef.current = terminar

  return (
    <div className="page">
      <nav className="breadcrumbs">
        <Link to="/ensayos">Ensayos</Link>
        <span>›</span>
        <span>{titulo}</span>
      </nav>

      <div className="quiz-card ensayo-rendir">
        <div className="quiz-toolbar">
          <span className="question-number">Pregunta {indice + 1} de {preguntas.length}</span>
          {estricto ? (
            <span className={`quiz-timer ${restantes <= 60 ? 'quiz-timer-urgente' : ''}`} role="timer" aria-live="off">
              ⏱ Quedan {formatoTiempo(restantes)}
            </span>
          ) : (
            <span className="quiz-timer">⏱ {formatoTiempo(segundos)}{limite && ` de ${formatoTiempo(limite)}`}</span>
          )}
        </div>
        <div className="quiz-progress">
          <div className="quiz-progress-bar" style={{ width: `${(respondidas / preguntas.length) * 100}%` }}></div>
        </div>

        {estricto && restantes <= 60 && restantes > 0 && (
          <p className="paes-nota" role="status">Queda menos de un minuto: el ensayo se entregará solo.</p>
        )}

        {!estricto && limite && segundos >= limite && (
          <p className="paes-nota" role="status">Se cumplió el tiempo de la prueba. Puedes terminar el ensayo o seguir practicando.</p>
        )}

        <div className="question">
          {pregunta.tema && <span className="page-eyebrow">{pregunta.tema}</span>}
          <TextoLectura key={pregunta.id_lectura} lectura={pregunta.lecturas} abierto />
          <h3>{pregunta.enunciado}</h3>
          <div className="options">
            {LETRAS.map((letra) => (
              <button
                key={letra}
                type="button"
                className={`option ${respuestas[indice] === letra ? 'selected' : ''}`}
                aria-pressed={respuestas[indice] === letra}
                onClick={() => marcar(letra)}
              >
                <span className="option-letter">{letra}</span>
                <span className="option-text">{pregunta[`alt_${letra.toLowerCase()}`]}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="ensayo-nav">
          <button className="btn btn-ghost" onClick={() => setIndice((i) => i - 1)} disabled={indice === 0}>
            ← Anterior
          </button>
          {indice < preguntas.length - 1 ? (
            <button className="btn btn-primary" onClick={() => setIndice((i) => i + 1)}>
              Siguiente →
            </button>
          ) : (
            <button className="btn btn-primary" onClick={() => setEtapa('confirmar')}>
              Terminar ensayo
            </button>
          )}
        </div>

        <div className="ensayo-paleta" aria-label="Ir a una pregunta">
          {preguntas.map((p, i) => (
            <button
              key={p.id}
              className={`ensayo-paleta-num ${i === indice ? 'actual' : ''} ${respuestas[i] ? 'respondida' : ''}`}
              onClick={() => setIndice(i)}
              aria-label={`Pregunta ${i + 1}${respuestas[i] ? ', respondida' : ''}`}
            >
              {i + 1}
            </button>
          ))}
        </div>

        {etapa === 'confirmar' && (
          <div className="ensayo-confirmar" role="alertdialog" aria-labelledby="confirmar-titulo">
            <h3 id="confirmar-titulo">¿Terminar el ensayo?</h3>
            <p>
              {sinResponder > 0
                ? `Te quedan ${sinResponder} pregunta${sinResponder === 1 ? '' : 's'} sin responder; contarán como malas.`
                : 'Respondiste todas las preguntas.'}
            </p>
            <div className="btn-row">
              <button className="btn btn-primary" onClick={terminar}>Sí, ver resultados</button>
              <button className="btn btn-ghost" onClick={() => setEtapa('rindiendo')}>Seguir respondiendo</button>
            </div>
          </div>
        )}

        {etapa === 'rindiendo' && indice < preguntas.length - 1 && (
          <button className="btn-link ensayo-terminar-ya" onClick={() => setEtapa('confirmar')}>
            Terminar ensayo ahora
          </button>
        )}
      </div>
    </div>
  )
}

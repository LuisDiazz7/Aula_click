import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getAsignaturasPorCurso } from '../services/contentService'
import { contarBanco, getContenidosEnsayo, getEnsayosPasados } from '../services/ensayoService'
import { formatoTiempo } from '../components/EnsayoRevision'
import { PRUEBAS_PAES, minutosSugeridos } from '../data/pruebasPaes'
import Loading from '../components/Loading'
import ContenidosSelector from '../components/ContenidosSelector'
import { puntajePaes } from '../utils/puntaje'

const CANTIDADES = [5, 10, 20, 40, 65]
const MINUTOS = [15, 30, 60, 90]
const OPCIONES_PAES = Object.entries(PRUEBAS_PAES).map(([clave, p]) => ({ valor: `paes:${clave}`, nombre: p.nombre }))
const ASIGNATURAS_CON_PAES = new Set(Object.values(PRUEBAS_PAES).map((p) => p.idAsignatura))

function formatoFecha(iso) {
  return new Date(iso).toLocaleString('es-CL', { dateStyle: 'medium', timeStyle: 'short' })
}

export default function Ensayos() {
  const navigate = useNavigate()
  const { perfil, usuarioDb } = useAuth()

  const [opciones, setOpciones] = useState([])
  const [pasados, setPasados] = useState([])
  const [cargando, setCargando] = useState(true)
  const [errorHistorial, setErrorHistorial] = useState('')

  const [fuente, setFuente] = useState('')
  const [contenido, setContenido] = useState(null) // { grupos, conteo } o { total } en especialidades
  const [seleccion, setSeleccion] = useState(new Set())
  const [cantidad, setCantidad] = useState(10)
  const [tiempo, setTiempo] = useState('sugerido') // 'sugerido' | 'libre' | 'otro' | minutos
  const [otrosMinutos, setOtrosMinutos] = useState('45')

  useEffect(() => {
    if (!perfil || !usuarioDb) return
    ;(async () => {
      const [{ data: asignaturas }, { data: historial, error }] = await Promise.all([
        perfil.id_curso ? getAsignaturasPorCurso(perfil.id_curso) : Promise.resolve({ data: [] }),
        getEnsayosPasados(usuarioDb.id),
      ])

      // Las asignaturas que tienen prueba PAES ya aparecen en el primer grupo de opciones.
      const lista = (asignaturas || [])
        .filter((a) => !ASIGNATURAS_CON_PAES.has(a.id))
        .map((a) => ({ valor: `asignatura:${a.id}`, nombre: a.nombre }))
      if (perfil.especialidades_tp) {
        lista.unshift({
          valor: `especialidad:${perfil.especialidades_tp.id}`,
          nombre: `Mi especialidad: ${perfil.especialidades_tp.nombre}`,
        })
      }
      setOpciones(lista)
      setFuente((actual) => actual || OPCIONES_PAES[0].valor)
      setPasados(historial || [])
      if (error) setErrorHistorial('No se pudo cargar tu historial de ensayos.')
      setCargando(false)
    })()
  }, [perfil, usuarioDb])

  // Contenidos que se pueden elegir en la fuente elegida, con cuántas preguntas aporta cada uno.
  // Por defecto entran todos los que tienen preguntas.
  useEffect(() => {
    if (!fuente) return
    let vigente = true
    setContenido(null)
    const [tipo, idTexto] = fuente.split(':')
    const id = tipo === 'paes' ? idTexto : Number(idTexto)
    ;(async () => {
      if (tipo === 'especialidad') {
        const { count } = await contarBanco(tipo, id)
        if (vigente) setContenido({ grupos: [], total: count })
        return
      }
      const { data } = await getContenidosEnsayo(tipo, id)
      if (!vigente) return
      const grupos = data?.grupos || []
      setContenido({ grupos, conteo: data?.conteo || {} })
      setSeleccion(new Set(grupos.flatMap((g) => g.items.filter((it) => it.preguntas > 0).map((it) => it.clave))))
    })()
    return () => { vigente = false }
  }, [fuente])

  if (cargando) return <Loading text="Cargando ensayos..." />

  const prueba = fuente.startsWith('paes:') ? PRUEBAS_PAES[fuente.slice(5)] : null

  // Contenidos elegidos y cuántas preguntas suman (un tema puede aparecer en varios contenidos).
  const items = (contenido?.grupos || []).flatMap((g) => g.items).filter((it) => it.preguntas > 0)
  const elegidos = items.filter((it) => seleccion.has(it.clave))
  const todosElegidos = elegidos.length === items.length
  const temasElegidos = [...new Set(elegidos.flatMap((it) => it.temas || []))]
  const lecturasElegidas = elegidos.flatMap((it) => it.lecturas || [])
  const disponibles = !contenido
    ? null
    : contenido.total ?? (lecturasElegidas.length
      ? elegidos.reduce((s, it) => s + it.preguntas, 0)
      : temasElegidos.reduce((s, t) => s + (contenido.conteo[t] || 0), 0))
  const maximo = disponibles ?? 0
  // En PAES la última opción es la prueba completa (65 en M1, Lenguaje e Historia; 55 en M2; 80 en Ciencias).
  const cantidades = prueba ? [...CANTIDADES.slice(0, -1), prueba.preguntas] : CANTIDADES
  const elegida = cantidades.includes(cantidad) ? cantidad : cantidades[cantidades.length - 1]
  const cantidadFinal = Math.min(elegida, maximo)
  const promedio = pasados.length
    ? Math.round(pasados.reduce((s, e) => s + e.puntaje, 0) / pasados.length)
    : 0
  const mejor = pasados.reduce((m, e) => Math.max(m, e.puntaje), 0)

  const sugerido = minutosSugeridos(prueba, cantidadFinal || cantidades[0])
  const minutosOtro = Math.min(300, Math.max(1, Math.round(Number(otrosMinutos)) || 0))
  const minutos = tiempo === 'libre' ? 0 : tiempo === 'sugerido' ? sugerido : tiempo === 'otro' ? minutosOtro : tiempo

  function comenzar(e) {
    e.preventDefault()
    const [tipo, id] = fuente.split(':')
    const params = new URLSearchParams({ tipo, id, n: cantidadFinal, t: minutos })
    // Solo se envía el filtro si el estudiante quitó algún contenido.
    if (!todosElegidos && temasElegidos.length) params.set('temas', temasElegidos.join(','))
    if (!todosElegidos && lecturasElegidas.length) params.set('lecturas', lecturasElegidas.join(','))
    navigate(`/ensayos/rendir?${params}`)
  }

  return (
    <div className="page">
      <div className="page-header">
        <span className="page-eyebrow">Practica como en la prueba real</span>
        <h1>Ensayos</h1>
        <p>Elige una prueba PAES, rinde un ensayo corto o completo, revisa cuáles tuviste buenas y malas, y aprende de la explicación de cada error.</p>
        <Link to="/ranking" className="btn btn-secondary btn-sm ensayo-ver-ranking">🏆 Ver ranking top 100</Link>
      </div>

      <form className="ensayo-crear" onSubmit={comenzar}>
        <h2>Crear un ensayo</h2>

        <div className="ensayo-crear-campos">
          <div className="field">
            <label htmlFor="fuente">Prueba</label>
            <select id="fuente" value={fuente} onChange={(e) => setFuente(e.target.value)} required>
              <optgroup label="Pruebas PAES">
                {OPCIONES_PAES.map((o) => (
                  <option key={o.valor} value={o.valor}>{o.nombre}</option>
                ))}
              </optgroup>
              {opciones.length > 0 && (
                <optgroup label="Otros ensayos">
                  {opciones.map((o) => (
                    <option key={o.valor} value={o.valor}>{o.nombre}</option>
                  ))}
                </optgroup>
              )}
            </select>
            {perfil?.area === 'Técnico Profesional' && !perfil.especialidades_tp && (
              <small>
                <Link to="/especialidades">Elige tu especialidad</Link> para hacer ensayos de ella.
              </small>
            )}
          </div>

          <fieldset className="field ensayo-cantidad">
            <legend>Cantidad de preguntas</legend>
            <div className="ensayo-cantidad-opciones">
              {cantidades.map((n) => (
                <label key={n} className={`ensayo-chip ${elegida === n ? 'activo' : ''} ${disponibles !== null && n > maximo && n !== cantidades[0] ? 'limitado' : ''}`}>
                  <input
                    type="radio"
                    name="cantidad"
                    value={n}
                    checked={elegida === n}
                    onChange={() => setCantidad(n)}
                  />
                  {prueba?.preguntas === n ? `Completo (${n})` : n}
                </label>
              ))}
            </div>
            <small>
              {disponibles === null
                ? 'Contando preguntas disponibles...'
                : disponibles === 0
                  ? items.length && !elegidos.length
                    ? 'Elige al menos un contenido.'
                    : 'Este ensayo aún no tiene preguntas.'
                  : `Con ${todosElegidos ? 'todos los contenidos' : 'los contenidos elegidos'} hay ${disponibles} preguntas; tu ensayo tendrá ${cantidadFinal}.`}
            </small>
          </fieldset>

          <fieldset className="field ensayo-cantidad">
            <legend>Tiempo</legend>
            <div className="ensayo-cantidad-opciones">
              {[
                { valor: 'sugerido', texto: `Sugerido (${sugerido} min)` },
                ...MINUTOS.map((m) => ({ valor: m, texto: `${m} min` })),
                { valor: 'otro', texto: 'Otro' },
                { valor: 'libre', texto: 'Sin límite' },
              ].map((o) => (
                <label key={o.valor} className={`ensayo-chip ${tiempo === o.valor ? 'activo' : ''}`}>
                  <input
                    type="radio"
                    name="tiempo"
                    value={o.valor}
                    checked={tiempo === o.valor}
                    onChange={() => setTiempo(o.valor)}
                  />
                  {o.texto}
                </label>
              ))}
            </div>
            {tiempo === 'otro' && (
              <label className="ensayo-otro-tiempo">
                <input
                  type="number"
                  min="1"
                  max="300"
                  inputMode="numeric"
                  value={otrosMinutos}
                  onChange={(e) => setOtrosMinutos(e.target.value)}
                  aria-label="Minutos del ensayo"
                />
                minutos
              </label>
            )}
            <small>
              {minutos
                ? `Tendrás ${minutos} minuto${minutos === 1 ? '' : 's'}. Cuando se acabe el tiempo, el ensayo se entrega solo.`
                : 'Sin límite: verás un cronómetro con el tiempo que llevas.'}
              {tiempo === 'sugerido' && (prueba ? ' El sugerido es proporcional al de la prueba oficial.' : ' El sugerido es de 2 minutos por pregunta.')}
            </small>
          </fieldset>
        </div>

        {contenido?.grupos.length > 0 && (
          <ContenidosSelector grupos={contenido.grupos} seleccion={seleccion} onChange={setSeleccion} />
        )}

        <button type="submit" className="btn btn-primary" disabled={!fuente || !cantidadFinal}>
          Comenzar ensayo
        </button>
      </form>

      <section className="ensayo-historial" aria-labelledby="pasados-titulo">
        <div className="ramas-head">
          <h2 id="pasados-titulo">Ensayos pasados</h2>
          {pasados.length > 0 && (
            <p>{pasados.length} rendido{pasados.length === 1 ? '' : 's'} · promedio {promedio}% · mejor {mejor}%</p>
          )}
        </div>

        {errorHistorial && <p className="form-error">{errorHistorial}</p>}

        {pasados.length === 0 ? (
          <p className="empty-state">Todavía no rindes ningún ensayo. ¡Crea el primero arriba!</p>
        ) : (
          <ul className="ensayo-pasados">
            {pasados.map((e) => (
              <li key={e.id}>
                <Link to={`/ensayos/${e.id}`} className="ensayo-pasado">
                  <div className="ensayo-pasado-info">
                    <strong>{e.titulo}</strong>
                    <small>{formatoFecha(e.fecha)} · {formatoTiempo(e.tiempo_segundos)}</small>
                  </div>
                  <div className="ensayo-pasado-nota">
                    <span className="ok">{e.correctas} buenas</span>
                    <span className="bad">{e.total_preguntas - e.correctas} malas</span>
                    <span className={`ensayo-pct ${e.puntaje >= 70 ? 'alto' : e.puntaje >= 40 ? 'medio' : 'bajo'}`}>
                      {e.puntaje}%
                    </span>
                    {(e.prueba || e.titulo.startsWith('Ensayo PAES')) && (
                      <span className="ensayo-pts">{e.puntaje_paes ?? puntajePaes(e.correctas, e.total_preguntas)} pts</span>
                    )}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getAsignaturasPorCurso } from '../services/contentService'
import { contarBanco, getEnsayosPasados } from '../services/ensayoService'
import { formatoTiempo } from '../components/EnsayoRevision'
import Loading from '../components/Loading'

const CANTIDADES = [10, 20, 30, 45]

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
  const [disponibles, setDisponibles] = useState(null)
  const [cantidad, setCantidad] = useState(10)

  useEffect(() => {
    if (!perfil || !usuarioDb) return
    ;(async () => {
      const [{ data: asignaturas }, { data: historial, error }] = await Promise.all([
        perfil.id_curso ? getAsignaturasPorCurso(perfil.id_curso) : Promise.resolve({ data: [] }),
        getEnsayosPasados(usuarioDb.id),
      ])

      const lista = (asignaturas || []).map((a) => ({ valor: `asignatura:${a.id}`, nombre: a.nombre }))
      if (perfil.especialidades_tp) {
        lista.unshift({
          valor: `especialidad:${perfil.especialidades_tp.id}`,
          nombre: `Mi especialidad: ${perfil.especialidades_tp.nombre}`,
        })
      }
      setOpciones(lista)
      setFuente((actual) => actual || lista[0]?.valor || '')
      setPasados(historial || [])
      if (error) setErrorHistorial('No se pudo cargar tu historial de ensayos.')
      setCargando(false)
    })()
  }, [perfil, usuarioDb])

  // Cuántas preguntas hay en el banco de la fuente elegida.
  useEffect(() => {
    if (!fuente) return
    let vigente = true
    setDisponibles(null)
    const [tipo, id] = fuente.split(':')
    contarBanco(tipo, Number(id)).then(({ count }) => {
      if (vigente) setDisponibles(count)
    })
    return () => { vigente = false }
  }, [fuente])

  if (cargando) return <Loading text="Cargando ensayos..." />

  const maximo = disponibles ?? 0
  const cantidadFinal = Math.min(cantidad, maximo)
  const promedio = pasados.length
    ? Math.round(pasados.reduce((s, e) => s + e.puntaje, 0) / pasados.length)
    : 0
  const mejor = pasados.reduce((m, e) => Math.max(m, e.puntaje), 0)

  function comenzar(e) {
    e.preventDefault()
    const [tipo, id] = fuente.split(':')
    navigate(`/ensayos/rendir?tipo=${tipo}&id=${id}&n=${cantidadFinal}`)
  }

  return (
    <div className="page">
      <div className="page-header">
        <span className="page-eyebrow">Practica como en la prueba real</span>
        <h1>Ensayos</h1>
        <p>Crea un ensayo con preguntas al azar, revisa cuáles tuviste buenas y malas, y aprende de la explicación de cada error.</p>
      </div>

      <form className="ensayo-crear" onSubmit={comenzar}>
        <h2>Crear un ensayo</h2>

        <div className="ensayo-crear-campos">
          <div className="field">
            <label htmlFor="fuente">Asignatura</label>
            <select id="fuente" value={fuente} onChange={(e) => setFuente(e.target.value)} required>
              {opciones.map((o) => (
                <option key={o.valor} value={o.valor}>{o.nombre}</option>
              ))}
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
              {CANTIDADES.map((n) => (
                <label key={n} className={`ensayo-chip ${cantidad === n ? 'activo' : ''} ${disponibles !== null && n > maximo && n !== CANTIDADES[0] ? 'limitado' : ''}`}>
                  <input
                    type="radio"
                    name="cantidad"
                    value={n}
                    checked={cantidad === n}
                    onChange={() => setCantidad(n)}
                  />
                  {n}
                </label>
              ))}
            </div>
            <small>
              {disponibles === null
                ? 'Contando preguntas disponibles...'
                : disponibles === 0
                  ? 'Esta asignatura aún no tiene preguntas.'
                  : `Hay ${disponibles} preguntas disponibles; tu ensayo tendrá ${cantidadFinal}.`}
            </small>
          </fieldset>
        </div>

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

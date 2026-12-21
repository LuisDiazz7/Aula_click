import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getAsignaturasPorCurso } from '../services/contentService'
import { contarBanco, getEnsayosPasados } from '../services/ensayoService'
import { formatoTiempo } from '../components/EnsayoRevision'
import { PRUEBAS_PAES, segundosSugeridos } from '../data/pruebasPaes'
import Loading from '../components/Loading'

const CANTIDADES = [10, 20, 30, 45]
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
  const [disponibles, setDisponibles] = useState(null)
  const [cantidad, setCantidad] = useState(10)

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

  // Cuántas preguntas hay en el banco de la fuente elegida.
  useEffect(() => {
    if (!fuente) return
    let vigente = true
    setDisponibles(null)
    const [tipo, id] = fuente.split(':')
    contarBanco(tipo, tipo === 'paes' ? id : Number(id)).then(({ count }) => {
      if (vigente) setDisponibles(count)
    })
    return () => { vigente = false }
  }, [fuente])

  if (cargando) return <Loading text="Cargando ensayos..." />

  const maximo = disponibles ?? 0
  const prueba = fuente.startsWith('paes:') ? PRUEBAS_PAES[fuente.slice(5)] : null
  const cantidades = prueba ? [10, 20, 30, prueba.preguntas] : CANTIDADES
  const elegida = cantidades.includes(cantidad) ? cantidad : cantidades[cantidades.length - 1]
  const cantidadFinal = Math.min(elegida, maximo)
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
        <p>Elige una prueba PAES, rinde un ensayo corto o completo, revisa cuáles tuviste buenas y malas, y aprende de la explicación de cada error.</p>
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
                  ? 'Este ensayo aún no tiene preguntas.'
                  : `Hay ${disponibles} preguntas disponibles; tu ensayo tendrá ${cantidadFinal}${prueba ? ` y un tiempo sugerido de ${formatoTiempo(segundosSugeridos(prueba, cantidadFinal))}` : ''}.`}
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

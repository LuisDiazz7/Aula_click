import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { getRanking } from '../services/ensayoService'
import { PRUEBAS_PAES } from '../data/pruebasPaes'
import { MINIMO_RANKING } from '../utils/puntaje'
import Loading from '../components/Loading'

const PRUEBAS = Object.entries(PRUEBAS_PAES).map(([clave, p]) => ({ clave, nombre: p.nombre }))
const MEDALLAS = { 1: '🥇', 2: '🥈', 3: '🥉' }

function formatoFecha(iso) {
  return new Date(iso).toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function Ranking() {
  const [params, setParams] = useSearchParams()
  const prueba = Object.hasOwn(PRUEBAS_PAES, params.get('prueba')) ? params.get('prueba') : 'm1'
  const [filas, setFilas] = useState(null)
  const [fallo, setFallo] = useState('')

  useEffect(() => {
    let vigente = true
    setFilas(null)
    setFallo('')
    getRanking(prueba).then(({ data, error, codigo }) => {
      if (!vigente) return
      if (error) {
        setFallo(
          codigo === 'PGRST202' || codigo === '42883'
            ? 'El ranking aún no está activado en la base de datos.'
            : 'No se pudo cargar el ranking.',
        )
      }
      setFilas(data || [])
    })
    return () => { vigente = false }
  }, [prueba])

  const top = (filas || []).filter((f) => f.posicion <= 100)
  const yo = (filas || []).find((f) => f.es_yo)

  return (
    <div className="page">
      <div className="page-header">
        <span className="page-eyebrow">Ensayos PAES</span>
        <h1>Ranking top 100</h1>
        <p>
          El mejor puntaje de cada estudiante en cada prueba. Cuentan los ensayos con todos los contenidos y al
          menos {MINIMO_RANKING} preguntas; el puntaje es una estimación en escala PAES (100 a 1000).
        </p>
      </div>

      <div className="ranking-pruebas" role="tablist" aria-label="Prueba">
        {PRUEBAS.map((p) => (
          <button
            key={p.clave}
            role="tab"
            aria-selected={prueba === p.clave}
            className={`ensayo-filtro ${prueba === p.clave ? 'activo' : ''}`}
            onClick={() => setParams({ prueba: p.clave }, { replace: true })}
          >
            {p.nombre}
          </button>
        ))}
      </div>

      {filas === null ? (
        <Loading text="Cargando ranking..." />
      ) : fallo ? (
        <p className="form-error">{fallo}</p>
      ) : (
        <>
          {yo ? (
            <p className="ranking-mi-lugar">
              Tu mejor posición: <strong>#{yo.posicion}</strong> con <strong>{yo.puntaje} puntos</strong>
              {yo.posicion > 100 && ' (fuera del top 100, ¡sigue practicando!)'}
            </p>
          ) : (
            <p className="ranking-mi-lugar">
              Aún no apareces en este ranking.{' '}
              <Link to="/ensayos">Rinde un ensayo de {PRUEBAS_PAES[prueba].nombre} con {MINIMO_RANKING} preguntas o más →</Link>
            </p>
          )}

          {top.length === 0 ? (
            <p className="empty-state">Todavía nadie entra a este ranking. ¡Puedes ser el primero!</p>
          ) : (
            <div className="ranking-tabla-envoltura">
              <table className="ranking-tabla">
                <thead>
                  <tr>
                    <th scope="col">#</th>
                    <th scope="col">Estudiante</th>
                    <th scope="col">Puntaje</th>
                    <th scope="col" className="ranking-col-extra">Buenas</th>
                    <th scope="col" className="ranking-col-extra">Fecha</th>
                  </tr>
                </thead>
                <tbody>
                  {top.map((f) => (
                    <tr key={`${f.posicion}-${f.nombre}-${f.fecha}`} className={f.es_yo ? 'ranking-yo' : ''}>
                      <td className="ranking-pos">{MEDALLAS[f.posicion] || f.posicion}</td>
                      <td>
                        {f.nombre}
                        {f.es_yo && <span className="tp-tu-curso">Tú</span>}
                      </td>
                      <td className="ranking-puntaje">{f.puntaje}</td>
                      <td className="ranking-col-extra">{f.correctas}/{f.total}</td>
                      <td className="ranking-col-extra">{formatoFecha(f.fecha)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}

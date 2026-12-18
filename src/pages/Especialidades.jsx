import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getSectoresTP } from '../services/tpService'
import Loading from '../components/Loading'

export default function Especialidades() {
  const { perfil } = useAuth()
  const [sectores, setSectores] = useState([])
  const [cargando, setCargando] = useState(true)
  const [fallo, setFallo] = useState('')
  const [filtro, setFiltro] = useState('')

  useEffect(() => {
    ;(async () => {
      const { data, error } = await getSectoresTP()
      if (error) setFallo('No se pudieron cargar las especialidades. Intenta nuevamente más tarde.')
      setSectores(data || [])
      setCargando(false)
    })()
  }, [])

  if (cargando) return <Loading text="Cargando especialidades..." />

  const texto = filtro.trim().toLowerCase()
  const visibles = sectores
    .map((s) => ({
      ...s,
      especialidades_tp: s.especialidades_tp.filter(
        (e) => !texto || e.nombre.toLowerCase().includes(texto) || s.nombre.toLowerCase().includes(texto),
      ),
    }))
    .filter((s) => s.especialidades_tp.length > 0)
  const total = sectores.reduce((n, s) => n + s.especialidades_tp.length, 0)

  return (
    <div className="page page-wide">
      <nav className="breadcrumbs">
        <Link to="/asignaturas">Asignaturas</Link>
        <span>›</span>
        <span>Técnico-Profesional</span>
      </nav>

      <div className="page-header">
        <span className="page-eyebrow">Enseñanza Media Técnico-Profesional</span>
        <h1>Especialidades técnico-profesionales</h1>
        <p>
          {total} especialidades agrupadas en {sectores.length} sectores económicos. Se cursan en 3° y 4° medio,
          después de la formación general común de 1° y 2° medio. Elige una para ver sus materias.
        </p>
      </div>

      {fallo ? (
        <p className="empty-state">{fallo}</p>
      ) : (
        <>
          <div className="field tp-buscar">
            <label htmlFor="buscar-especialidad">Buscar especialidad o sector</label>
            <input
              id="buscar-especialidad"
              type="search"
              value={filtro}
              onChange={(e) => setFiltro(e.target.value)}
              placeholder="Ej: Programación, Minero, Gastronomía..."
            />
          </div>

          {visibles.length === 0 && <p className="empty-state">No hay especialidades que coincidan con “{filtro}”.</p>}

          <div className="tp-sectores">
            {visibles.map((s) => (
              <section key={s.id} className="tp-sector" aria-labelledby={`sector-${s.id}`}>
                <header className="tp-sector-head">
                  <span className="tp-sector-num">{String(s.id).padStart(2, '0')}</span>
                  <div>
                    <h2 id={`sector-${s.id}`}>{s.nombre}</h2>
                    <p>{s.descripcion}</p>
                  </div>
                </header>
                <ul className="tp-especialidades">
                  {s.especialidades_tp.map((e) => {
                    const esMia = perfil?.id_especialidad === e.id
                    return (
                      <li key={e.id}>
                        <Link to={`/especialidad/${e.id}`} className={`tp-especialidad ${esMia ? 'mia' : ''}`}>
                          <strong>{e.nombre}</strong>
                          {e.menciones_tp.length > 0 && (
                            <small>Menciones: {e.menciones_tp.map((m) => m.nombre).join(', ')}</small>
                          )}
                          {esMia && <span className="tp-badge">Mi especialidad</span>}
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

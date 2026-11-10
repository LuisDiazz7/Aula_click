import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getEspecialidad } from '../services/tpService'
import { actualizarPerfilEstudiante } from '../services/profileService'
import Loading from '../components/Loading'

export default function DetalleEspecialidad() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { perfil, usuarioDb, cargarPerfil } = useAuth()
  const [esp, setEsp] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [fallo, setFallo] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [errorGuardar, setErrorGuardar] = useState('')

  useEffect(() => {
    ;(async () => {
      setCargando(true)
      setFallo('')
      const { data, error } = await getEspecialidad(id)
      if (error || !data) setFallo('No encontramos esta especialidad.')
      setEsp(data || null)
      setCargando(false)
    })()
  }, [id])

  if (cargando) return <Loading text="Cargando especialidad..." />

  if (fallo) {
    return (
      <div className="page">
        <nav className="breadcrumbs">
          <Link to="/especialidades">Especialidades</Link>
        </nav>
        <p className="empty-state">{fallo}</p>
      </div>
    )
  }

  const esMia = perfil?.id_especialidad === esp.id
  const materias = esp.materias_tp || []
  const totalPreguntas = esp.preguntas_tp?.[0]?.count ?? 0

  async function elegirComoMia() {
    setGuardando(true)
    setErrorGuardar('')
    const res = await actualizarPerfilEstudiante(perfil.id, {
      nombre: perfil.nombre,
      idCurso: perfil.id_curso,
      area: 'Técnico Profesional',
      idEspecialidad: esp.id,
      idMencion: null,
    })
    if (res.error) setErrorGuardar(res.error)
    else await cargarPerfil(usuarioDb.id)
    setGuardando(false)
  }

  return (
    <div className="page">
      <nav className="breadcrumbs">
        <Link to="/asignaturas">Asignaturas</Link>
        <span>›</span>
        <Link to="/especialidades">Técnico-Profesional</Link>
        <span>›</span>
        <span>{esp.nombre}</span>
      </nav>

      <header className="rama-hero tp-hero">
        <span className="page-eyebrow">Sector {esp.sectores_tp?.nombre}</span>
        <h1>{esp.nombre}</h1>
        <p>{esp.descripcion}</p>

        <dl className="rama-stats tp-stats">
          <div><dt>Materias</dt><dd>{materias.length}</dd></div>
          <div><dt>Menciones</dt><dd>{esp.menciones_tp?.length || '—'}</dd></div>
          <div><dt>Preguntas</dt><dd>{totalPreguntas}</dd></div>
        </dl>

        <div className="btn-row tp-acciones">
          <button
            className="btn btn-primary"
            onClick={() => navigate(`/ensayos/rendir?tipo=especialidad&id=${esp.id}&n=${totalPreguntas}`)}
            disabled={totalPreguntas === 0}
          >
            Hacer un ensayo de {esp.nombre}
          </button>
          {esMia ? (
            <span className="tp-badge">Mi especialidad</span>
          ) : (
            <button className="btn btn-secondary" onClick={elegirComoMia} disabled={guardando || !perfil}>
              {guardando ? 'Guardando...' : 'Elegir como mi especialidad'}
            </button>
          )}
        </div>
        {errorGuardar && <p className="form-error">{errorGuardar}</p>}
      </header>

      <section aria-labelledby="materias-titulo">
        <div className="ramas-head">
          <h2 id="materias-titulo">Materias de la especialidad</h2>
          <p>Lo que aprenderás en 3° y 4° medio</p>
        </div>

        {materias.length === 0 ? (
          <p className="empty-state">Esta especialidad aún no tiene materias cargadas.</p>
        ) : (
          <ol className="tp-materias">
            {materias.map((m, i) => (
              <li key={m.id} className="tp-materia">
                <span className="rama-card-num">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3>{m.nombre}</h3>
                  <p>{m.descripcion}</p>
                </div>
              </li>
            ))}
          </ol>
        )}
      </section>

      {esp.menciones_tp?.length > 0 && (
        <section className="tp-bloque" aria-labelledby="menciones-titulo">
          <h2 id="menciones-titulo">Menciones</h2>
          <p className="muted">En 4° medio puedes profundizar en una de estas áreas:</p>
          <ul className="tp-chips">
            {esp.menciones_tp.map((m) => (
              <li key={m.id} className="chip-chip">{m.nombre}</li>
            ))}
          </ul>
        </section>
      )}

      {esp.campo_laboral && (
        <section className="tp-bloque" aria-labelledby="campo-titulo">
          <h2 id="campo-titulo">¿Dónde puedes trabajar?</h2>
          <p>{esp.campo_laboral}</p>
        </section>
      )}
    </div>
  )
}

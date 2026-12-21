import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useProgreso } from '../hooks/useProgreso'
import { getAsignaturasPorCurso } from '../services/contentService'
import { getModulosEspecialidad } from '../services/tpService'
import SubjectCard from '../components/SubjectCard'
import Loading from '../components/Loading'

export default function Asignaturas() {
  const { perfil, usuarioDb } = useAuth()
  const progreso = useProgreso(usuarioDb?.id)
  const [asignaturas, setAsignaturas] = useState([])
  const [cargando, setCargando] = useState(true)
  const [misModulos, setMisModulos] = useState([])

  // Nombres de los módulos técnico-profesionales que el estudiante eligió estudiar.
  useEffect(() => {
    const elegidos = perfil?.modulos_tp || []
    if (perfil?.area !== 'Técnico Profesional' || !perfil.id_especialidad || !elegidos.length) {
      setMisModulos([])
      return
    }
    let vigente = true
    getModulosEspecialidad(perfil.id_especialidad).then(({ data }) => {
      if (vigente) setMisModulos((data || []).filter((m) => elegidos.includes(m.id)))
    })
    return () => { vigente = false }
  }, [perfil])

  useEffect(() => {
    if (!perfil?.id_curso) {
      setCargando(false)
      return
    }
    ;(async () => {
      const { data } = await getAsignaturasPorCurso(perfil.id_curso)
      setAsignaturas(data || [])
      setCargando(false)
    })()
  }, [perfil])

  if (cargando) return <Loading text="Cargando asignaturas..." />

  return (
    <div className="page">
      <div className="page-header">
        <span className="page-eyebrow">{perfil?.cursos?.nombre}</span>
        <h1>Mis asignaturas</h1>
        <p>Selecciona una asignatura para ver sus unidades y ramas.</p>
      </div>

      {perfil?.area === 'Técnico Profesional' && (
        <section className="tp-mi-especialidad" aria-labelledby="tp-titulo">
          <div>
            <span className="page-eyebrow">Formación técnico-profesional</span>
            {perfil.especialidades_tp ? (
              <>
                <h2 id="tp-titulo">{perfil.especialidades_tp.nombre}</h2>
                <p>
                  Sector {perfil.especialidades_tp.sectores_tp?.nombre}
                  {perfil.menciones_tp ? ` · Mención ${perfil.menciones_tp.nombre}` : ''}
                </p>
                {misModulos.length > 0 && (
                  <>
                    <p className="tp-mis-modulos-titulo">Estudias {misModulos.length} módulos:</p>
                    <ul className="tp-chips tp-mis-modulos">
                      {misModulos.map((m) => (
                        <li key={m.id} className="chip-chip">{m.nombre}</li>
                      ))}
                    </ul>
                  </>
                )}
              </>
            ) : (
              <>
                <h2 id="tp-titulo">Elige tu especialidad</h2>
                <p>Selecciona una de las 35 especialidades para ver sus módulos y hacer ensayos.</p>
              </>
            )}
          </div>
          <div className="btn-row">
            {perfil.especialidades_tp && (
              <Link to={`/especialidad/${perfil.especialidades_tp.id}`} className="btn btn-primary">
                Ver mis módulos
              </Link>
            )}
            <Link to="/especialidades" className="btn btn-secondary">
              {perfil.especialidades_tp ? 'Ver todas las especialidades' : 'Explorar especialidades'}
            </Link>
          </div>
        </section>
      )}

      {perfil?.area !== 'Técnico Profesional' && (
        <p className="tp-enlace muted">
          ¿Te interesa la formación técnica? <Link to="/especialidades">Conoce las 35 especialidades técnico-profesionales →</Link>
        </p>
      )}

      <h2 className="asignaturas-subtitulo">Formación general</h2>
      {asignaturas.length === 0 ? (
        <p className="empty-state">No hay asignaturas disponibles para tu curso.</p>
      ) : (
        <div className="grid">
          {asignaturas.map((a) => (
            <SubjectCard
              key={a.id}
              asignatura={a}
              cursoNombre={perfil?.cursos?.nombre}
              progreso={progreso.porcentajeDeAsignatura(a.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
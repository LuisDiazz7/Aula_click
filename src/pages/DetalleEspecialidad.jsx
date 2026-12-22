import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getEspecialidad } from '../services/tpService'
import { actualizarPerfilEstudiante } from '../services/profileService'
import Loading from '../components/Loading'
import { agruparModulos, cursoModulos, modulosAplicables, totalHoras } from '../utils/modulosTP'

export default function DetalleEspecialidad() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { perfil, usuarioDb, cargarPerfil } = useAuth()
  const [esp, setEsp] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [fallo, setFallo] = useState('')
  const [guardando, setGuardando] = useState(false)
  const [errorGuardar, setErrorGuardar] = useState('')
  const [moduloGuardando, setModuloGuardando] = useState(null)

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
  const horas = totalHoras(modulosAplicables(materias, esp.menciones_tp?.[0]?.id))
  const misModulos = new Set(esMia ? perfil.modulos_tp || [] : [])
  const puedeElegir = esMia && Array.isArray(perfil.modulos_tp)
  const grupos = agruparModulos(materias, esp.menciones_tp || [])
  const miCurso = esMia ? cursoModulos(perfil.cursos?.nombre) : null
  // Grupos que tocan en el curso del estudiante: su curso y, en 4° medio, su mención y el módulo común.
  const esDeMiCurso = (clave) =>
    (miCurso === '3° medio' && clave === '3') ||
    (miCurso === '4° medio' && (clave === '4' || clave === 'comun' || clave === `mencion-${perfil.id_mencion}`))

  // Guarda el perfil completo con otra lista de módulos elegidos.
  async function guardarModulos(modulos) {
    return actualizarPerfilEstudiante(perfil.id, {
      nombre: perfil.nombre,
      idCurso: perfil.id_curso,
      area: perfil.area,
      idEspecialidad: perfil.id_especialidad,
      idMencion: perfil.id_mencion,
      modulos,
    })
  }

  async function alternarModulo(idModulo) {
    setModuloGuardando(idModulo)
    setErrorGuardar('')
    const actuales = perfil.modulos_tp || []
    const res = await guardarModulos(
      actuales.includes(idModulo) ? actuales.filter((m) => m !== idModulo) : [...actuales, idModulo],
    )
    if (res.error) setErrorGuardar(res.error)
    else await cargarPerfil(usuarioDb.id)
    setModuloGuardando(null)
  }

  async function elegirComoMia() {
    setGuardando(true)
    setErrorGuardar('')
    const res = await actualizarPerfilEstudiante(perfil.id, {
      nombre: perfil.nombre,
      idCurso: perfil.id_curso,
      area: 'Técnico Profesional',
      idEspecialidad: esp.id,
      idMencion: null,
      modulos: modulosAplicables(materias, null, cursoModulos(perfil.cursos?.nombre)).map((m) => m.id),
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
          <div><dt>Módulos</dt><dd>{materias.length}</dd></div>
          {horas > 0 && <div><dt>Horas</dt><dd>{horas.toLocaleString('es-CL')}</dd></div>}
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
          <h2 id="materias-titulo">Módulos de la especialidad</h2>
          <p>
            Programa oficial del Mineduc para 3° y 4° medio.
            {puedeElegir && ' Agrega a «Mis módulos» los que quieres ver en tu página de asignaturas.'}
          </p>
        </div>

        {materias.length === 0 ? (
          <p className="empty-state">Esta especialidad aún no tiene módulos cargados.</p>
        ) : (
          grupos.map((g) => (
            <div key={g.clave} className="tp-modulos-grupo">
              <h3 className="tp-modulos-titulo">
                {g.titulo}
                {g.detalle && <span>{g.detalle}</span>}
                {esDeMiCurso(g.clave) && <em className="tp-tu-curso">Tu curso</em>}
              </h3>
              <ol className="tp-materias">
                {g.modulos.map((m) => {
                  const estudiando = misModulos.has(m.id)
                  return (
                    <li key={m.id} className={`tp-materia ${estudiando ? 'estudiando' : ''}`}>
                      <span className="rama-card-num">{String(m.orden).padStart(2, '0')}</span>
                      <div>
                        <h4>{m.nombre}</h4>
                        <p>{m.descripcion}</p>
                        {m.horas && <span className="tp-materia-horas">{m.horas} horas pedagógicas</span>}
                      </div>
                      {m.id_tema && (
                        <Link to={`/tema/${m.id_tema}`} className="btn btn-sm btn-primary tp-materia-material">
                          📚 Ver material
                        </Link>
                      )}
                      {puedeElegir && (
                        <button
                          type="button"
                          className={`btn btn-sm ${estudiando ? 'btn-secondary' : 'btn-ghost'}`}
                          aria-pressed={estudiando}
                          disabled={moduloGuardando !== null}
                          onClick={() => alternarModulo(m.id)}
                        >
                          {moduloGuardando === m.id ? 'Guardando...' : estudiando ? '✓ En mis módulos' : '+ Mis módulos'}
                        </button>
                      )}
                    </li>
                  )
                })}
              </ol>
            </div>
          ))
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

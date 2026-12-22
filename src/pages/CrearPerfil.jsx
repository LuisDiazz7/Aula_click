import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getCursos, crearPerfilEstudiante, getUsuarioPorCorreo, getPerfilEstudiante } from '../services/profileService'
import Loading from '../components/Loading'
import EspecialidadSelector from '../components/EspecialidadSelector'
import { cursoModulos } from '../utils/modulosTP'

const AREAS = [
  {
    valor: 'Científico Humanista',
    titulo: 'Científico-Humanista',
    texto: 'Asignaturas de formación general, temario y ensayos PAES.',
  },
  {
    valor: 'Técnico Profesional',
    titulo: 'Técnico-Profesional',
    texto: 'Lo mismo, más tu especialidad técnica y sus módulos oficiales.',
  },
]

export default function CrearPerfil() {
  const navigate = useNavigate()
  const { user, usuarioDb, perfil, cargarPerfil } = useAuth()

  const [cursos, setCursos] = useState([])
  const [nombre, setNombre] = useState(user?.user_metadata?.nombre || '')
  const [idCurso, setIdCurso] = useState('')
  const [area, setArea] = useState('Científico Humanista')
  const [tp, setTp] = useState({ idEspecialidad: '', idMencion: '', modulos: [] })
  const [usuarioId, setUsuarioId] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const [inicializando, setInicializando] = useState(true)

  useEffect(() => {
    if (!user) return
    ;(async () => {
      const { data: cursosData } = await getCursos()
      setCursos(cursosData || [])

      let id = usuarioDb?.id
      if (!id) {
        const { data } = await getUsuarioPorCorreo(user.email)
        id = data?.id
      }
      setUsuarioId(id)

      // Si el perfil ya existe (p. ej. el contexto aún no lo había cargado),
      // no volvemos a pedir los datos.
      if (id) {
        const { data: existente } = await getPerfilEstudiante(id)
        if (existente) {
          await cargarPerfil(id)
          navigate('/inicio', { replace: true })
          return
        }
      }
      setInicializando(false)
    })()
  }, [user, usuarioDb])

  if (perfil) return <Navigate to="/inicio" replace />
  if (inicializando) return <Loading text="Preparando tu perfil..." />
  if (!user || !usuarioId) {
    return (
      <div className="page">
        <p>Hubo un problema con tu sesión. Intenta <button className="btn btn-link" onClick={() => navigate('/login')}>iniciar sesión</button> nuevamente.</p>
      </div>
    )
  }

  const esTP = area === 'Técnico Profesional'
  const cursoElegido = cursos.find((c) => String(c.id) === idCurso)
  const curso = cursoModulos(cursoElegido?.nombre)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!nombre.trim()) return setError('Ingresa tu nombre.')
    if (!idCurso) return setError('Selecciona tu curso.')
    if (esTP && !tp.idEspecialidad) return setError('Selecciona tu especialidad técnico-profesional.')
    if (esTP && tp.modulos.length === 0) return setError('Elige al menos un módulo para estudiar.')

    setCargando(true)
    const result = await crearPerfilEstudiante({
      idUsuario: usuarioId,
      nombre: nombre.trim(),
      idCurso: Number(idCurso),
      area,
      idEspecialidad: Number(tp.idEspecialidad) || null,
      idMencion: curso === '3° medio' ? null : Number(tp.idMencion) || null,
      modulos: tp.modulos,
    })

    if (result.error) {
      setError(result.error)
      setCargando(false)
      return
    }

    await cargarPerfil(usuarioId)
    navigate('/inicio', { replace: true })
  }

  return (
    <div className="page perfil-setup">
      <header className="perfil-setup-head">
        <span className="page-eyebrow">Último paso</span>
        <h1>Crea tu perfil</h1>
        <p>Con estos datos armamos tu plan de estudio. Puedes cambiarlos cuando quieras desde "Mi perfil".</p>
      </header>

      <form onSubmit={handleSubmit} className="perfil-setup-form" noValidate>
        <section className="perfil-paso" aria-labelledby="paso-datos">
          <span className="perfil-paso-num" aria-hidden="true">1</span>
          <div className="perfil-paso-cuerpo">
            <h2 id="paso-datos">Tus datos</h2>
            <div className="field">
              <label htmlFor="nombre">Nombre completo</label>
              <input
                id="nombre"
                type="text"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Ej: María González Pérez"
                autoComplete="name"
                required
              />
            </div>

            <div className="field">
              <span className="field-label" id="curso-label">¿En qué curso estás?</span>
              <div className="perfil-cursos" role="radiogroup" aria-labelledby="curso-label">
                {cursos.map((c) => (
                  <label key={c.id} className={`perfil-curso-opcion ${idCurso === String(c.id) ? 'activo' : ''}`}>
                    <input
                      type="radio"
                      name="curso"
                      value={c.id}
                      checked={idCurso === String(c.id)}
                      onChange={() => setIdCurso(String(c.id))}
                    />
                    {c.nombre}
                  </label>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="perfil-paso" aria-labelledby="paso-formacion">
          <span className="perfil-paso-num" aria-hidden="true">2</span>
          <div className="perfil-paso-cuerpo">
            <h2 id="paso-formacion">Tu formación</h2>
            <div className="perfil-areas" role="radiogroup" aria-labelledby="paso-formacion">
              {AREAS.map((a) => (
                <label key={a.valor} className={`perfil-area ${area === a.valor ? 'activo' : ''}`}>
                  <input
                    type="radio"
                    name="area"
                    value={a.valor}
                    checked={area === a.valor}
                    onChange={() => setArea(a.valor)}
                  />
                  <span className="perfil-area-titulo">{a.titulo}</span>
                  <span className="perfil-area-texto">{a.texto}</span>
                </label>
              ))}
            </div>
          </div>
        </section>

        {esTP && (
          <section className="perfil-paso" aria-labelledby="paso-especialidad">
            <span className="perfil-paso-num" aria-hidden="true">3</span>
            <div className="perfil-paso-cuerpo">
              <h2 id="paso-especialidad">Tu especialidad</h2>
              <p className="perfil-paso-ayuda">
                Elige entre las 35 especialidades técnico-profesionales de Chile, agrupadas por sector.
              </p>
              {!idCurso && <p className="perfil-paso-ayuda">Elige primero tu curso para ver los módulos que te tocan.</p>}
              <EspecialidadSelector valor={tp} onChange={setTp} conModulos={Boolean(idCurso)} curso={curso} />
            </div>
          </section>
        )}

        {error && <p className="form-error" role="alert">{error}</p>}

        <button type="submit" className="btn btn-primary btn-block perfil-setup-enviar" disabled={cargando}>
          {cargando ? 'Guardando...' : 'Guardar y empezar'}
        </button>
      </form>
    </div>
  )
}

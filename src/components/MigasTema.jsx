import { Link } from 'react-router-dom'
import { ID_ASIGNATURA_TP, especialidadDeRama } from '../utils/modulosTP'

// Migas de pan de un tema. Si el tema es un módulo técnico-profesional, el camino pasa por su
// especialidad en vez de por la asignatura y la rama. `children` son los pasos finales.
export default function MigasTema({ rama, children }) {
  if (rama?.id_asignatura === ID_ASIGNATURA_TP) {
    const idEspecialidad = especialidadDeRama(rama.id)
    return (
      <nav className="breadcrumbs">
        <Link to="/asignaturas">Asignaturas</Link>
        <span>›</span>
        <Link to="/especialidades">Técnico-Profesional</Link>
        <span>›</span>
        {idEspecialidad ? <Link to={`/especialidad/${idEspecialidad}`}>{rama.nombre}</Link> : <span>{rama.nombre}</span>}
        <span>›</span>
        {children}
      </nav>
    )
  }

  return (
    <nav className="breadcrumbs">
      <Link to="/asignaturas">Asignaturas</Link>
      <span>›</span>
      <Link to={`/asignatura/${rama?.id_asignatura}`}>Asignatura</Link>
      <span>›</span>
      <Link to={`/rama/${rama?.id}`}>Rama</Link>
      <span>›</span>
      {children}
    </nav>
  )
}

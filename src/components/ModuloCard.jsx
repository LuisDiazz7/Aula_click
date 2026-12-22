import { Link } from 'react-router-dom'
import { IconArrowRight } from '../utils/icons'

// Tarjeta de un módulo técnico-profesional, con el mismo formato que las asignaturas.
// Si el módulo ya tiene material (id_tema), lleva a su página de videos, PDFs y ejercicios.
export default function ModuloCard({ modulo, mencion, idEspecialidad }) {
  const detalle = modulo.comun
    ? 'Módulo común · 4° medio'
    : [modulo.curso, mencion && `Mención ${mencion}`].filter(Boolean).join(' · ')

  return (
    <div className="card subject-card modulo-card" data-icon="tp">
      <div className="subject-card-top">
        <div className="subject-icon" aria-hidden="true">🛠️</div>
        <div className="subject-body">
          <h3>{modulo.nombre}</h3>
          {detalle && <span className="subject-course">{detalle}</span>}
        </div>
      </div>
      <p className="subject-desc">{modulo.descripcion}</p>

      {modulo.id_tema ? (
        <>
          <ul className="modulo-recursos" aria-label="Material disponible">
            <li>🎬 Videos</li>
            <li>📄 PDF</li>
            <li>✏️ Ejercicios</li>
          </ul>
          <Link to={`/tema/${modulo.id_tema}`} className="subject-cta">
            Estudiar
            <IconArrowRight />
          </Link>
        </>
      ) : (
        <>
          <p className="modulo-pronto">Material en preparación</p>
          <Link to={`/especialidad/${idEspecialidad}`} className="subject-cta">
            Ver la especialidad
            <IconArrowRight />
          </Link>
        </>
      )}
    </div>
  )
}

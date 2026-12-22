import { useEffect } from 'react'
import { IconPlus, IconTrash, IconX } from '../../utils/icons'

/** Panel lateral con las conversaciones anteriores del Tutor IA. */
export default function TutorHistorial({
  abierto,
  onCerrar,
  onNueva,
  onSeleccionar,
  onEliminar,
  conversaciones = [],
  activaId = null,
  cargando = false,
}) {
  useEffect(() => {
    if (!abierto) return
    const alTeclear = (e) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', alTeclear)
    return () => window.removeEventListener('keydown', alTeclear)
  }, [abierto, onCerrar])

  return (
    <>
      <div
        className={`ti-velo ${abierto ? 'visible' : ''}`}
        onClick={onCerrar}
        aria-hidden="true"
      />
      <aside
        className={`ti-historial ${abierto ? 'abierto' : ''}`}
        aria-label="Conversaciones anteriores"
        aria-hidden={!abierto}
        inert={!abierto}
      >
        <div className="ti-historial-cabeza">
          <h2>Conversaciones</h2>
          <button type="button" className="ti-boton-icono" onClick={onCerrar} aria-label="Cerrar">
            <IconX aria-hidden="true" />
          </button>
        </div>

        <button type="button" className="ti-nueva" onClick={onNueva}>
          <IconPlus aria-hidden="true" />
          Nueva conversación
        </button>

        {cargando && conversaciones.length === 0 ? (
          <p className="ti-historial-vacio">Cargando…</p>
        ) : conversaciones.length === 0 ? (
          <p className="ti-historial-vacio">Tus conversaciones aparecerán aquí.</p>
        ) : (
          <ul className="ti-historial-lista">
            {conversaciones.map((c) => {
              const titulo = c.titulo || 'Nueva conversación'
              const activa = c.id === activaId
              return (
                <li key={c.id} className={activa ? 'activa' : ''}>
                  <button
                    type="button"
                    className="ti-historial-item"
                    onClick={() => onSeleccionar(c)}
                    aria-current={activa ? 'true' : undefined}
                    title={titulo}
                  >
                    {titulo}
                  </button>
                  <button
                    type="button"
                    className="ti-historial-borrar"
                    onClick={() => onEliminar(c)}
                    aria-label={`Eliminar conversación: ${titulo}`}
                    title="Eliminar"
                  >
                    <IconTrash aria-hidden="true" />
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </aside>
    </>
  )
}

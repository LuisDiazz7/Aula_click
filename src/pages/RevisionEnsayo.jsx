import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { getEnsayo, eliminarEnsayo } from '../services/ensayoService'
import EnsayoRevision from '../components/EnsayoRevision'
import Loading from '../components/Loading'

export default function RevisionEnsayo() {
  const { id } = useParams()
  const navigate = useNavigate()
  // Al llegar justo después de entregar el ensayo se anima el puntaje.
  const location = useLocation()
  const recienEntregado = Boolean(location.state?.recienEntregado)
  const [ensayo, setEnsayo] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [fallo, setFallo] = useState('')
  const [confirmarBorrado, setConfirmarBorrado] = useState(false)
  const [borrando, setBorrando] = useState(false)

  useEffect(() => {
    ;(async () => {
      setCargando(true)
      const { data, error } = await getEnsayo(id)
      if (error || !data) setFallo('No encontramos este ensayo.')
      setEnsayo(data || null)
      setCargando(false)
    })()
  }, [id])

  async function borrar() {
    setBorrando(true)
    const res = await eliminarEnsayo(id)
    if (res.error) {
      setFallo(res.error)
      setBorrando(false)
      return
    }
    navigate('/ensayos', { replace: true })
  }

  if (cargando) return <Loading text="Cargando ensayo..." />

  return (
    <div className="page">
      <nav className="breadcrumbs">
        <Link to="/ensayos">Ensayos</Link>
        <span>›</span>
        <span>{ensayo?.titulo || 'Ensayo'}</span>
      </nav>

      {fallo || !ensayo ? (
        <p className="empty-state">{fallo}</p>
      ) : (
        <>
          <div className="page-header">
            <span className="page-eyebrow">
              {new Date(ensayo.fecha).toLocaleString('es-CL', { dateStyle: 'long', timeStyle: 'short' })}
            </span>
            <h1>{ensayo.titulo}</h1>
          </div>

          <EnsayoRevision
            ensayo={ensayo}
            revelar={recienEntregado}
            // Al cerrar la animación se olvida el aviso, para que no se repita al recargar.
            onRevelado={() => navigate(location.pathname, { replace: true })}
          />

          <div className="btn-row ensayo-acciones">
            <Link to="/ensayos" className="btn btn-primary">Crear otro ensayo</Link>
            {confirmarBorrado ? (
              <>
                <button className="btn btn-secondary" onClick={borrar} disabled={borrando}>
                  {borrando ? 'Eliminando...' : 'Sí, eliminar'}
                </button>
                <button className="btn btn-ghost" onClick={() => setConfirmarBorrado(false)}>Cancelar</button>
              </>
            ) : (
              <button className="btn btn-ghost" onClick={() => setConfirmarBorrado(true)}>Eliminar ensayo</button>
            )}
          </div>
        </>
      )}
    </div>
  )
}

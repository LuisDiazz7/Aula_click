import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { enlaceRecuperacion } from './services/supabase'
import { AuthProvider, useAuth } from './context/AuthContext'
import { RequireAuth, RequireProfile, RedirectIfAuthed } from './components/ProtectedRoute'
import Navbar from './components/Navbar'
import Login from './pages/Login'
import Registro from './pages/Registro'
import RecuperarPassword from './pages/RecuperarPassword'
import RestablecerPassword from './pages/RestablecerPassword'
import CrearPerfil from './pages/CrearPerfil'
import Home from './pages/Home'
import Asignaturas from './pages/Asignaturas'
import DetalleAsignatura from './pages/DetalleAsignatura'
import DetalleRama from './pages/DetalleRama'
import DetalleTema from './pages/DetalleTema'
import Ejercitacion from './pages/Ejercitacion'
import Perfil from './pages/Perfil'
import TutorIA from './pages/TutorIA'
import Landing from './pages/Landing'
import Privacidad from './pages/Privacidad'
import Especialidades from './pages/Especialidades'
import DetalleEspecialidad from './pages/DetalleEspecialidad'
import Ensayos from './pages/Ensayos'
import RendirEnsayo from './pages/RendirEnsayo'
import RevisionEnsayo from './pages/RevisionEnsayo'
import Ranking from './pages/Ranking'
import ActualizarVersion from './components/ActualizarVersion'

function FallbackRoute() {
  const { user, perfil } = useAuth()
  const destino = user ? (perfil ? '/inicio' : '/crear-perfil') : '/login'
  return <Navigate to={destino} replace />
}

function Shell() {
  return (
    <div className="app">
      <Navbar />
      <main className="app-main">
        <Routes>
          <Route element={<RedirectIfAuthed />}>
            <Route path="/login" element={<Login />} />
            <Route path="/registro" element={<Registro />} />
            <Route path="/recuperar-password" element={<RecuperarPassword />} />
          </Route>

          <Route path="/restablecer-password" element={<RestablecerPassword />} />
          <Route path="/privacidad" element={<Privacidad />} />

          <Route element={<RequireAuth />}>
            <Route path="/crear-perfil" element={<CrearPerfil />} />

            <Route element={<RequireProfile />}>
              <Route path="/inicio" element={<Home />} />
              <Route path="/asignaturas" element={<Asignaturas />} />
              <Route path="/asignatura/:id" element={<DetalleAsignatura />} />
              <Route path="/rama/:id" element={<DetalleRama />} />
              <Route path="/tema/:id" element={<DetalleTema />} />
              <Route path="/tema/:id/ejercitacion" element={<Ejercitacion />} />
              <Route path="/tutor-ia" element={<TutorIA />} />
              <Route path="/perfil" element={<Perfil />} />
              <Route path="/especialidades" element={<Especialidades />} />
              <Route path="/especialidad/:id" element={<DetalleEspecialidad />} />
              <Route path="/ensayos" element={<Ensayos />} />
              <Route path="/ensayos/rendir" element={<RendirEnsayo />} />
              <Route path="/ensayos/:id" element={<RevisionEnsayo />} />
              <Route path="/ranking" element={<Ranking />} />
            </Route>
          </Route>

          <Route path="*" element={<FallbackRoute />} />
        </Routes>
      </main>
    </div>
  )
}

// Lleva a crear la nueva contraseña cuando se entra con el enlace de recuperación,
// aunque Supabase haya enviado al usuario a otra página de la app.
function IrARestablecer() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  useEffect(() => {
    if (enlaceRecuperacion.activo && pathname !== '/restablecer-password') {
      navigate('/restablecer-password', { replace: true })
    }
  }, [navigate, pathname])
  return null
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <IrARestablecer />
        <ActualizarVersion />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="*" element={<Shell />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { getSession, onAuthStateChange, asegurarUsuarioEnBase } from '../services/authService'
import { getPerfilEstudiante } from '../services/profileService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [usuarioDb, setUsuarioDb] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [loading, setLoading] = useState(true)

  async function cargarPerfil(idUsuario) {
    const { data } = await getPerfilEstudiante(idUsuario)
    setPerfil(data || null)
    return data || null
  }

  const ultimaPeticion = useRef(0)

  // Carga sesión, usuario y perfil, y los publica TODOS juntos. Si se publicara
  // `user` antes de tener el perfil, las rutas verían "usuario sin perfil" por
  // un instante y redirigirían a /crear-perfil aunque el perfil ya exista.
  async function refrescarSesion() {
    const peticion = ++ultimaPeticion.current
    const session = await getSession()
    const nuevoUser = session?.user ?? null
    let dbUser = null
    let nuevoPerfil = null

    if (nuevoUser) {
      dbUser = (await asegurarUsuarioEnBase(nuevoUser.email)) || null
      if (dbUser) {
        const { data } = await getPerfilEstudiante(dbUser.id)
        nuevoPerfil = data || null
      }
    }

    // Ignora respuestas de llamadas anteriores que terminaron más tarde.
    if (peticion !== ultimaPeticion.current) return

    setUser(nuevoUser)
    setUsuarioDb(dbUser)
    setPerfil(nuevoPerfil)
    setLoading(false)
  }

  useEffect(() => {
    refrescarSesion()
    const { data: subscription } = onAuthStateChange(() => refrescarSesion())
    return () => subscription?.subscription?.unsubscribe()
  }, [])

  return (
    <AuthContext.Provider value={{ user, usuarioDb, perfil, loading, cargarPerfil, refrescarSesion }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
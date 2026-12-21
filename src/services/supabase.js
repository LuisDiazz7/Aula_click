import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Faltan las variables VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY en el archivo .env')
}

// Supabase borra del enlace los datos de recuperación al leerlos, así que se guardan antes.
// Si la dirección del enlace no está permitida en Supabase, el correo lleva a la página
// principal en vez de /restablecer-password; con esto la app igual sabe a dónde ir.
const datosEnlace = new URLSearchParams(window.location.hash.slice(1))
export const enlaceRecuperacion = {
  activo: datosEnlace.get('type') === 'recovery' || datosEnlace.has('error_code'),
  error: datosEnlace.get('error_code'),
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

supabase.auth.onAuthStateChange((evento) => {
  if (evento === 'PASSWORD_RECOVERY') enlaceRecuperacion.activo = true
})
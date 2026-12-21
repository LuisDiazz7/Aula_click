import { supabase } from './supabase'

export async function signUp(correo, contrasena, nombre) {
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email: correo,
    password: contrasena,
    // El nombre queda en la cuenta para no volver a pedirlo al crear el perfil.
    options: nombre ? { data: { nombre } } : undefined,
  })

  if (authError) return { error: authError.message }
  if (!authData?.user) return { error: 'No se pudo crear la cuenta. Revisa la información.' }

  // Sin sesión significa que Supabase exige confirmar el correo antes de entrar.
  return { success: true, user: authData.user, requiereConfirmacion: !authData.session }
}

export async function signIn(correo, contrasena) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: correo,
    password: contrasena,
  })

  if (error) return { error: error.message }
  await asegurarUsuarioEnBase(correo)
  return { success: true, user: data.user }
}

export async function signOut() {
  const { error } = await supabase.auth.signOut()
  if (error) return { error: error.message }
  return { success: true }
}

export async function resetPasswordForEmail(correo) {
  const { error } = await supabase.auth.resetPasswordForEmail(correo, {
    redirectTo: `${window.location.origin}/restablecer-password`,
  })

  // Supabase limita cuántos correos se envían por hora en todo el proyecto.
  if (error?.code === 'over_email_send_rate_limit' || error?.status === 429) {
    return {
      error:
        'Se enviaron demasiados correos en poco tiempo. Espera alrededor de una hora y vuelve a intentarlo. Si ya te llegó un enlace, usa el más reciente.',
    }
  }
  if (error) return { error: error.message }
  return { success: true }
}

export async function updatePassword(nuevaContrasena) {
  const { error } = await supabase.auth.updateUser({ password: nuevaContrasena })
  if (error) return { error: error.message }
  return { success: true }
}

export async function getSession() {
  const { data } = await supabase.auth.getSession()
  return data.session
}

export function onAuthStateChange(callback) {
  return supabase.auth.onAuthStateChange((_event, session) => callback(session))
}

// Crea (si no existe) la fila de la tabla `usuario` relacionada con el correo.
// Solo se invoca cuando ya hay una sesión autenticada (RLS lo permite).
export async function asegurarUsuarioEnBase(correo) {
  if (!correo) return null

  const { data: existente } = await supabase
    .from('usuario')
    .select('id')
    .eq('correo', correo.toLowerCase())
    .maybeSingle()

  if (existente) return existente

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: insertado, error } = await supabase
    .from('usuario')
    .insert({ correo: correo.toLowerCase(), contrasena: null, auth_uid: user.id })
    .select('id')
    .single()

  if (error) return null
  return insertado
}
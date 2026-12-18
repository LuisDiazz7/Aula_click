import { supabase } from './supabase'

// Sectores con sus especialidades y menciones (para el catálogo y los formularios de perfil).
export async function getSectoresTP() {
  const { data, error } = await supabase
    .from('sectores_tp')
    .select(`
      id,
      nombre,
      descripcion,
      especialidades_tp ( id, nombre, descripcion, menciones_tp ( id, nombre ) )
    `)
    .order('id')
    .order('id', { referencedTable: 'especialidades_tp' })

  if (error) return { error: error.message }
  return { data }
}

export async function getEspecialidad(idEspecialidad) {
  const { data, error } = await supabase
    .from('especialidades_tp')
    .select(`
      id,
      nombre,
      descripcion,
      campo_laboral,
      sectores_tp ( id, nombre ),
      menciones_tp ( id, nombre ),
      materias_tp ( id, nombre, descripcion, orden ),
      preguntas_tp ( count )
    `)
    .eq('id', idEspecialidad)
    .order('orden', { referencedTable: 'materias_tp' })
    .single()

  if (error) return { error: error.message }
  return { data }
}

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

// De más completo a más básico: id_tema llega con la migración 0015 (material de estudio)
// y horas, curso y mención con la 0012. Si falta una columna se prueba con la lista siguiente.
const CAMPOS_MODULO = [
  'id, nombre, descripcion, orden, horas, curso, comun, id_mencion, id_tema',
  'id, nombre, descripcion, orden, horas, curso, comun, id_mencion',
  'id, nombre, descripcion, orden',
]

export async function getEspecialidad(idEspecialidad) {
  let res
  for (const campos of CAMPOS_MODULO) {
    res = await consultarEspecialidad(idEspecialidad, campos)
    if (res.codigo !== '42703') break
  }
  return res
}

async function consultarEspecialidad(idEspecialidad, campos) {
  const { data, error } = await supabase
    .from('especialidades_tp')
    .select(`
      id,
      nombre,
      descripcion,
      campo_laboral,
      sectores_tp ( id, nombre ),
      menciones_tp ( id, nombre ),
      materias_tp ( ${campos} ),
      preguntas_tp ( count )
    `)
    .eq('id', idEspecialidad)
    .order('orden', { referencedTable: 'materias_tp' })
    .single()

  if (error) return { error: error.message, codigo: error.code }
  return { data }
}

// Módulos oficiales de una especialidad: horas, curso, mención y si es el módulo común.
export async function getModulosEspecialidad(idEspecialidad) {
  const consultar = (campos) =>
    supabase.from('materias_tp').select(campos).eq('id_especialidad', idEspecialidad).order('orden')

  let res
  for (const campos of CAMPOS_MODULO) {
    res = await consultar(campos)
    if (res.error?.code !== '42703') break
  }
  const { data, error } = res
  if (error) return { error: error.message }
  return { data }
}

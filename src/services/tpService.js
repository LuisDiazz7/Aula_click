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

const CAMPOS_MODULO = 'id, nombre, descripcion, orden, horas, curso, comun, id_mencion'
const CAMPOS_MATERIA_BASE = 'id, nombre, descripcion, orden'

export async function getEspecialidad(idEspecialidad) {
  const res = await consultarEspecialidad(idEspecialidad, CAMPOS_MODULO)
  // Sin la migración 0012 la tabla aún no tiene horas, curso ni mención de cada módulo.
  if (res.codigo === '42703') return consultarEspecialidad(idEspecialidad, CAMPOS_MATERIA_BASE)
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

  let { data, error } = await consultar(CAMPOS_MODULO)
  // Sin la migración 0012 se leen las materias de referencia, sin horas ni curso.
  if (error?.code === '42703') ({ data, error } = await consultar(CAMPOS_MATERIA_BASE))
  if (error) return { error: error.message }
  return { data }
}

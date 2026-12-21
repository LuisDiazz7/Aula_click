import { supabase } from './supabase'

export async function getUsuarioPorCorreo(correo) {
  const { data, error } = await supabase
    .from('usuario')
    .select('id, correo')
    .eq('correo', correo.toLowerCase())
    .maybeSingle()

  if (error) return { error: error.message }
  return { data }
}

export async function getCursos() {
  const { data, error } = await supabase
    .from('cursos')
    .select('id, nombre')
    .order('id')

  if (error) return { error: error.message }
  return { data }
}

const CAMPOS_PERFIL_BASE = 'id, nombre, id_curso, area, cursos ( id, nombre )'
const CAMPOS_PERFIL_TP = `${CAMPOS_PERFIL_BASE}, id_especialidad, id_mencion,
  especialidades_tp ( id, nombre, sectores_tp ( id, nombre ) ),
  menciones_tp ( id, nombre )`
const CAMPOS_PERFIL = `${CAMPOS_PERFIL_TP}, modulos_tp`

export async function getPerfilEstudiante(idUsuario) {
  const consultar = (campos) =>
    supabase.from('perfil_estudiante').select(campos).eq('id_usuario', idUsuario).maybeSingle()

  let { data, error } = await consultar(CAMPOS_PERFIL)
  // Si la base aún no tiene los módulos elegidos (0012) o la especialidad (0008),
  // se lee lo que exista para no tratar al estudiante como si no tuviera perfil.
  if (faltaMigracionTP(error)) ({ data, error } = await consultar(CAMPOS_PERFIL_TP))
  if (faltaMigracionTP(error)) ({ data, error } = await consultar(CAMPOS_PERFIL_BASE))

  if (error) return { error: error.message }
  return { data }
}

// Solo se envían especialidad y mención cuando el área es Técnico Profesional.
function camposPerfil({ nombre, idCurso, area, idEspecialidad, idMencion, modulos }) {
  const esTP = area === 'Técnico Profesional'
  return {
    nombre,
    id_curso: idCurso,
    area,
    id_especialidad: esTP ? idEspecialidad || null : null,
    id_mencion: esTP ? idMencion || null : null,
    modulos_tp: esTP ? modulos || [] : [],
  }
}

// Error de PostgREST/Postgres por columna o relación inexistente: la base aún no
// tiene la migración 0008 (especialidad y mención en el perfil).
function faltaMigracionTP(error) {
  return ['42703', 'PGRST200', 'PGRST204'].includes(error?.code)
}

// Ejecuta la escritura con los campos completos; si la base todavía no tiene las
// columnas de especialidad, la repite solo con los campos básicos del perfil.
async function escribirPerfil(ejecutar, datos) {
  const completos = camposPerfil(datos)
  let { data, error } = await ejecutar(completos, CAMPOS_PERFIL)
  if (faltaMigracionTP(error)) {
    // Sin la migración 0012: se guarda todo menos los módulos elegidos.
    const { modulos_tp: _modulos, ...sinModulos } = completos
    ;({ data, error } = await ejecutar(sinModulos, CAMPOS_PERFIL_TP))
  }
  if (faltaMigracionTP(error)) {
    const { nombre, id_curso, area } = completos
    ;({ data, error } = await ejecutar({ nombre, id_curso, area }, CAMPOS_PERFIL_BASE))
  }
  if (error) return { error: error.message }
  return { data }
}

export async function crearPerfilEstudiante({ idUsuario, ...datos }) {
  return escribirPerfil(
    (campos, select) =>
      supabase.from('perfil_estudiante').insert({ id_usuario: idUsuario, ...campos }).select(select).single(),
    datos,
  )
}

export async function actualizarPerfilEstudiante(idPerfil, datos) {
  return escribirPerfil(
    (campos, select) =>
      supabase.from('perfil_estudiante').update(campos).eq('id', idPerfil).select(select).single(),
    datos,
  )
}

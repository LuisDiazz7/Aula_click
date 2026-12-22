// Ayudas para mostrar los módulos oficiales de una especialidad técnico-profesional.

// Curso de los módulos ('3° medio' o '4° medio') según el nombre del curso del perfil.
// Devuelve null si el nombre no permite saberlo (se muestran ambos cursos).
export function cursoModulos(nombreCurso = '') {
  const tiene3 = /3\s*°/.test(nombreCurso)
  const tiene4 = /4\s*°/.test(nombreCurso)
  if (tiene3 && !tiene4) return '3° medio'
  if (tiene4 && !tiene3) return '4° medio'
  return null
}

// Módulos que corresponden al estudiante: los de la especialidad, el común y los de su mención,
// solo de su curso si se indica. Sin mención elegida no se incluyen módulos de mención.
export function modulosAplicables(modulos, idMencion, curso = null) {
  return modulos.filter(
    (m) =>
      (!m.id_mencion || String(m.id_mencion) === String(idMencion)) &&
      (!curso || !m.curso || m.curso === curso),
  )
}

// Grupos para mostrar en pantalla: 3° medio, 4° medio, cada mención y el módulo común.
// `menciones` = [{ id, nombre }]. Si se indica `idMencion`, solo aparece esa mención.
export function agruparModulos(modulos, menciones = [], idMencion = '') {
  const grupos = []
  const agregar = (clave, titulo, detalle, lista) => {
    if (lista.length) grupos.push({ clave, titulo, detalle, modulos: lista })
  }
  const propios = modulos.filter((m) => !m.id_mencion && !m.comun)
  agregar('3', '3° medio', 'Módulos de la especialidad', propios.filter((m) => m.curso === '3° medio'))
  agregar('4', '4° medio', 'Módulos de la especialidad', propios.filter((m) => m.curso === '4° medio'))
  // Si los módulos aún no tienen curso (base sin la migración 0012), se muestran juntos.
  agregar('sin-curso', 'Módulos de la especialidad', '', propios.filter((m) => !m.curso))

  for (const mencion of menciones) {
    if (idMencion && String(mencion.id) !== String(idMencion)) continue
    agregar(
      `mencion-${mencion.id}`,
      `Mención ${mencion.nombre}`,
      '4° medio',
      modulos.filter((m) => String(m.id_mencion) === String(mencion.id)),
    )
  }
  agregar('comun', 'Módulo común', '4° medio · todas las especialidades', modulos.filter((m) => m.comun))
  return grupos
}

export const totalHoras = (modulos) => modulos.reduce((suma, m) => suma + (m.horas || 0), 0)

// Material de estudio de los módulos (migración 0015): cada módulo con material es un tema de una
// asignatura propia, que no se asigna a ningún curso. Sus ramas son 100 (módulo común) y
// 100 + id de la especialidad. Debe coincidir con scripts/generar-material-tp.mjs.
export const ID_ASIGNATURA_TP = 6
const ID_RAMA_COMUN_TP = 100

// Id de la especialidad a la que pertenece una rama de módulos (null en el módulo común).
export function especialidadDeRama(idRama) {
  const id = Number(idRama)
  return id > ID_RAMA_COMUN_TP ? id - ID_RAMA_COMUN_TP : null
}

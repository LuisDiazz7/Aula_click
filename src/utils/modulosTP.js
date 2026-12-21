// Ayudas para mostrar los módulos oficiales de una especialidad técnico-profesional.

// Módulos que corresponden al estudiante: los de la especialidad, el común y los de su mención.
// Sin mención elegida se incluyen solo los de la especialidad y el común.
export function modulosAplicables(modulos, idMencion) {
  return modulos.filter((m) => !m.id_mencion || String(m.id_mencion) === String(idMencion))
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
  agregar('comun', 'Módulo común', 'Todas las especialidades', modulos.filter((m) => m.comun))
  return grupos
}

export const totalHoras = (modulos) => modulos.reduce((suma, m) => suma + (m.horas || 0), 0)

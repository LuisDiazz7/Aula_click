export function mezclar(lista) {
  const copia = [...lista]
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copia[i], copia[j]] = [copia[j], copia[i]]
  }
  return copia
}

function agrupar(preguntas, clave) {
  const grupos = new Map()
  for (const p of preguntas) grupos.set(p[clave], [...(grupos.get(p[clave]) || []), p])
  return [...grupos.values()]
}

// Toma una pregunta de cada tema por vuelta, para que el ensayo cubra todo el temario.
export function elegirPorTema(preguntas, cantidad) {
  const temas = mezclar(agrupar(preguntas, 'id_tema').map(mezclar))
  const elegidas = []
  for (let vuelta = 0; elegidas.length < cantidad; vuelta++) {
    const disponibles = temas.filter((t) => t.length > vuelta)
    if (!disponibles.length) break
    elegidas.push(...disponibles.map((t) => t[vuelta]))
  }
  return mezclar(elegidas.slice(0, cantidad))
}

// Elige textos al azar y mantiene juntas y en orden las preguntas de cada uno.
export function elegirPorLectura(preguntas, cantidad) {
  return mezclar(agrupar(preguntas, 'id_lectura'))
    .flatMap((grupo) => grupo.sort((a, b) => a.orden - b.orden))
    .slice(0, cantidad)
}

// Puntajes de un ensayo.

// Puntaje estimado en escala PAES (100 a 1000), proporcional a las respuestas buenas.
// Es una estimación: el DEMRE convierte con tablas propias de cada prueba y año.
export function puntajePaes(correctas, total) {
  if (!total) return 100
  return Math.round(100 + (900 * correctas) / total)
}

// Nota chilena de 1,0 a 7,0 con 60 % de exigencia (4,0 = 60 % de logro).
export function notaChilena(correctas, total) {
  if (!total) return 1
  const logro = correctas / total
  const nota = logro < 0.6 ? 1 + (3 * logro) / 0.6 : 4 + (3 * (logro - 0.6)) / 0.4
  return Math.round(nota * 10) / 10
}

export const formatoNota = (nota) => nota.toFixed(1).replace('.', ',')

// Reglas para que un ensayo PAES cuente en el ranking (las mismas que aplica la base).
export const MINIMO_RANKING = 20
export function motivoFueraDeRanking(ensayo) {
  if (!ensayo.prueba) return 'Solo los ensayos PAES cuentan para el ranking.'
  if (ensayo.personalizado) return 'No cuenta para el ranking porque elegiste solo algunos contenidos.'
  if (ensayo.total_preguntas < MINIMO_RANKING) return `Para el ranking, el ensayo debe tener al menos ${MINIMO_RANKING} preguntas.`
  return null
}

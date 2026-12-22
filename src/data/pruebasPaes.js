// Pruebas PAES que se pueden rendir como ensayo, con el largo y la duración oficiales
// (temarios DEMRE, Admisión 2027). Los temas de cada prueba salen del temario.
import { TEMARIO_PAES } from './temarioPaes.js'

const temasDe = (asignatura, indice = 0) => [
  ...new Set(
    TEMARIO_PAES[asignatura].pruebas[indice].ejes.flatMap((e) => e.contenidos.flatMap((c) => c.temas)),
  ),
]

const temasM1 = temasDe('matemática', 0)

// Ejes y contenidos de una prueba, para elegir qué entra en un ensayo.
const ejesDe = (asignatura, indice = 0, prefijo = '') =>
  TEMARIO_PAES[asignatura].pruebas[indice].ejes.map((e) => ({
    nombre: `${prefijo}${e.nombre}`,
    contenidos: e.contenidos.map((c) => ({ nombre: c.nombre, temas: c.temas })),
  }))

export const PRUEBAS_PAES = {
  m1: { nombre: 'Matemática M1', idAsignatura: 1, preguntas: 65, minutos: 140, temas: temasM1, ejes: ejesDe('matemática', 0) },
  // M2 evalúa sus propios contenidos y también todos los de M1.
  m2: {
    nombre: 'Matemática M2',
    idAsignatura: 1,
    preguntas: 55,
    minutos: 140,
    temas: [...new Set([...temasDe('matemática', 1), ...temasM1])],
    ejes: [...ejesDe('matemática', 1), ...ejesDe('matemática', 0, 'M1 · ')],
  },
  // Competencia Lectora se arma con textos completos, no con preguntas sueltas por tema.
  lectora: { nombre: 'Lenguaje (Competencia Lectora)', idAsignatura: 2, preguntas: 65, minutos: 150, lecturas: true },
  ciencias: { nombre: 'Ciencias', idAsignatura: 4, preguntas: 80, minutos: 160, temas: temasDe('ciencias'), ejes: ejesDe('ciencias') },
  historia: {
    nombre: 'Historia y Ciencias Sociales',
    idAsignatura: 5,
    preguntas: 65,
    minutos: 120,
    temas: temasDe('historia'),
    ejes: ejesDe('historia'),
  },
}

// Tiempo proporcional al de la prueba oficial para un ensayo de `cantidad` preguntas.
export function segundosSugeridos(prueba, cantidad) {
  return Math.round((prueba.minutos * cantidad) / prueba.preguntas) * 60
}

// Minutos sugeridos para un ensayo: proporcionales a la prueba oficial en PAES,
// y 2 minutos por pregunta en los demás ensayos.
export function minutosSugeridos(prueba, cantidad) {
  if (prueba) return Math.max(1, Math.round((prueba.minutos * cantidad) / prueba.preguntas))
  return Math.max(5, cantidad * 2)
}

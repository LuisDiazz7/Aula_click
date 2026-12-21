// Pruebas PAES que se pueden rendir como ensayo, con el largo y la duración oficiales
// (temarios DEMRE, Admisión 2027). Los temas de cada prueba salen del temario.
import { TEMARIO_PAES } from './temarioPaes.js'

const temasDe = (asignatura, indice = 0) => [
  ...new Set(
    TEMARIO_PAES[asignatura].pruebas[indice].ejes.flatMap((e) => e.contenidos.flatMap((c) => c.temas)),
  ),
]

const temasM1 = temasDe('matemática', 0)

export const PRUEBAS_PAES = {
  m1: { nombre: 'Matemática M1', idAsignatura: 1, preguntas: 65, minutos: 140, temas: temasM1 },
  // M2 evalúa sus propios contenidos y también todos los de M1.
  m2: {
    nombre: 'Matemática M2',
    idAsignatura: 1,
    preguntas: 55,
    minutos: 140,
    temas: [...new Set([...temasDe('matemática', 1), ...temasM1])],
  },
  // Competencia Lectora se arma con textos completos, no con preguntas sueltas por tema.
  lectora: { nombre: 'Lenguaje (Competencia Lectora)', idAsignatura: 2, preguntas: 65, minutos: 150, lecturas: true },
  ciencias: { nombre: 'Ciencias', idAsignatura: 4, preguntas: 80, minutos: 160, temas: temasDe('ciencias') },
  historia: {
    nombre: 'Historia y Ciencias Sociales',
    idAsignatura: 5,
    preguntas: 65,
    minutos: 120,
    temas: temasDe('historia'),
  },
}

// Tiempo proporcional al de la prueba oficial para un ensayo de `cantidad` preguntas.
export function segundosSugeridos(prueba, cantidad) {
  return Math.round((prueba.minutos * cantidad) / prueba.preguntas) * 60
}

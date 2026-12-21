import matematica from './matematica.mjs'
import lenguaje from './lenguaje.mjs'
import ingles from './ingles.mjs'
import ciencias from './ciencias.mjs'
import historia from './historia.mjs'
import matematicaPaes from './matematica-paes.mjs'
import cienciasPaes from './ciencias-paes.mjs'
import historiaPaes from './historia-paes.mjs'
import { matematica2027, lenguaje2027, ciencias2027, historia2027 } from './p2027/index.mjs'

// Temas agregados para completar el temario PAES (se cargan con la migración 0007).
export const TEMAS_PAES = [...matematicaPaes, ...cienciasPaes, ...historiaPaes]

// Temas que completan el temario de la Admisión 2027 (se cargan con la migración 0010).
export const TEMAS_PAES_2027 = [...matematica2027, ...lenguaje2027, ...ciencias2027, ...historia2027]

export const ASIGNATURAS = [
  ['Matemática', [...matematica, ...matematicaPaes, ...matematica2027]],
  ['Lenguaje', [...lenguaje, ...lenguaje2027]],
  ['Inglés', ingles],
  ['Ciencias', [...ciencias, ...cienciasPaes, ...ciencias2027]],
  ['Historia', [...historia, ...historiaPaes, ...historia2027]],
]

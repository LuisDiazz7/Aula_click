// Temas que completan el temario PAES Regular, Admisión 2027 (DEMRE).
// En estos archivos la primera alternativa siempre es la correcta; el orden final
// lo define mezclarAlternativas().
import matematica from './matematica.mjs'
import lenguaje from './lenguaje.mjs'
import ciencias from './ciencias.mjs'
import historia from './historia.mjs'
import videos from './videos.mjs'

const preparar = (temas) =>
  temas.map((t) => ({
    ...t,
    videos: videos[t.slug] ?? [],
    ejercicios: t.ejercicios.map(([enunciado, alternativas, explicacion]) => [enunciado, alternativas, 'A', explicacion]),
  }))

export const matematica2027 = preparar(matematica)
export const lenguaje2027 = preparar(lenguaje)
export const ciencias2027 = preparar(ciencias)
export const historia2027 = preparar(historia)

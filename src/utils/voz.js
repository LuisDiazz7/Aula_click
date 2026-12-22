// Voz del Tutor IA con las APIs del navegador: leer en voz alta
// (speechSynthesis) y dictar (SpeechRecognition). Ninguna necesita servidor.

const sintesis = typeof window !== 'undefined' ? window.speechSynthesis : undefined
const Reconocimiento =
  typeof window !== 'undefined'
    ? window.SpeechRecognition || window.webkitSpeechRecognition
    : undefined

export const puedeHablar = Boolean(sintesis && typeof SpeechSynthesisUtterance !== 'undefined')
export const puedeEscuchar = Boolean(Reconocimiento)

const PREFERIDAS = ['es-CL', 'es-419', 'es-US', 'es-MX', 'es-AR', 'es-CO', 'es-ES']

function elegirVoz() {
  const voces = sintesis?.getVoices() ?? []
  const espanol = voces.filter((v) => v.lang?.toLowerCase().startsWith('es'))
  for (const lang of PREFERIDAS) {
    const exactas = espanol.filter((v) => v.lang?.toLowerCase() === lang.toLowerCase())
    // Las voces "Google" y "Natural" suenan mejor que las del sistema.
    const buena = exactas.find((v) => /google|natural|online/i.test(v.name))
    if (buena || exactas[0]) return buena || exactas[0]
  }
  return espanol[0] ?? null
}

/** Deja el texto listo para leerse en voz alta. */
function limpiar(texto) {
  return texto
    .replace(/^\s*>\s?/gm, '')
    .replace(/\s*≥\s*/g, ' mayor o igual que ')
    .replace(/\s*≤\s*/g, ' menor o igual que ')
    .replace(/\s*>=\s*/g, ' mayor o igual que ')
    .replace(/\s*<=\s*/g, ' menor o igual que ')
    .replace(/\s+>\s+/g, ' mayor que ')
    .replace(/\s+<\s+/g, ' menor que ')
    .replace(/[*_#`~]/g, '')
    .replace(/([.!?:;])?\s*\n+\s*/g, (_, signo) => `${signo || '.'} `)
    .replace(/\s{2,}/g, ' ')
    .trim()
}

/**
 * Divide en frases cortas: Chrome corta las lecturas largas a los ~15 s, así
 * que se encolan de a una.
 */
function frases(texto) {
  const partes = limpiar(texto).match(/[^.!?¿¡;:]+[.!?;:]*|[¿¡][^?!]+[?!]/g) ?? [texto]
  const salida = []
  let actual = ''
  for (const parte of partes) {
    if ((actual + parte).length > 180 && actual) {
      salida.push(actual.trim())
      actual = ''
    }
    actual += parte
  }
  if (actual.trim()) salida.push(actual.trim())
  return salida
}

let turno = 0
let terminarAnterior = null

/**
 * Lee el texto en voz alta. `alTerminar` se llama una sola vez, cuando termina
 * o cuando otra lectura (o `callar`) la interrumpe.
 */
export function hablar(texto, { alEmpezar, alTerminar } = {}) {
  if (!puedeHablar || !texto?.trim()) {
    alTerminar?.()
    return
  }
  callar()
  const mio = ++turno
  const voz = elegirVoz()
  const cola = frases(texto)
  let terminado = false
  const fin = () => {
    if (terminado) return
    terminado = true
    alTerminar?.()
  }

  cola.forEach((frase, i) => {
    const u = new SpeechSynthesisUtterance(frase)
    u.lang = voz?.lang || 'es-CL'
    if (voz) u.voice = voz
    u.rate = 1.03
    u.pitch = 1
    if (i === 0) u.onstart = () => mio === turno && alEmpezar?.()
    if (i === cola.length - 1) u.onend = fin
    u.onerror = fin
    sintesis.speak(u)
  })

  // Si otra lectura empieza, esta se da por terminada.
  terminarAnterior = fin
}

export function callar() {
  turno++
  const anterior = terminarAnterior
  terminarAnterior = null
  if (sintesis?.speaking || sintesis?.pending) sintesis.cancel()
  anterior?.()
}

/**
 * Dicta en español. Devuelve una función para detener el dictado.
 * `alTexto(texto, final)` recibe lo que se va entendiendo.
 */
export function escuchar({ alTexto, alTerminar, alError } = {}) {
  if (!Reconocimiento) {
    alError?.('Tu navegador no permite dictar. Prueba con Chrome o Edge.')
    alTerminar?.()
    return () => {}
  }
  const rec = new Reconocimiento()
  rec.lang = 'es-CL'
  rec.interimResults = true
  rec.continuous = false
  rec.maxAlternatives = 1

  rec.onresult = (event) => {
    let texto = ''
    let final = false
    for (let i = 0; i < event.results.length; i++) {
      texto += event.results[i][0].transcript
      if (event.results[i].isFinal) final = true
    }
    alTexto?.(texto, final)
  }
  rec.onerror = (event) => {
    if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
      alError?.('Permite el uso del micrófono para dictar tu pregunta.')
    } else if (event.error !== 'no-speech' && event.error !== 'aborted') {
      alError?.('No pude escucharte. Inténtalo de nuevo.')
    }
  }
  rec.onend = () => alTerminar?.()

  try {
    rec.start()
  } catch {
    alTerminar?.()
  }
  return () => {
    try {
      rec.stop()
    } catch {
      // ya estaba detenido
    }
  }
}

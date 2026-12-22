import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router-dom'

const CADA = 60 * 1000 // revisa como mucho una vez por minuto

// Script principal con el que se cargó esta pestaña (p. ej. /assets/index-AbC123.js).
const scriptDe = (html) => html.match(/\/assets\/index-[\w-]+\.js/)?.[0] ?? null
const scriptActual = () =>
  [...document.querySelectorAll('script[src]')].map((s) => scriptDe(s.getAttribute('src'))).find(Boolean) ?? null

// Si se publicó una versión nueva mientras la pestaña estaba abierta, recarga la página al
// cambiar de pantalla, para que el estudiante no siga usando la versión antigua.
// No recarga mientras se rinde un ensayo ni cuando la pantalla trae datos de la anterior
// (como el puntaje recién entregado), para no perder nada.
export default function ActualizarVersion() {
  const location = useLocation()
  const ultimaRevision = useRef(null)

  useEffect(() => {
    if (import.meta.env.DEV) return
    const ahora = Date.now()
    // La primera pantalla se acaba de cargar: ya es la versión publicada.
    if (ultimaRevision.current === null) {
      ultimaRevision.current = ahora
      return
    }
    if (location.pathname.startsWith('/ensayos/rendir') || location.state) return
    if (ahora - ultimaRevision.current < CADA) return
    ultimaRevision.current = ahora

    const actual = scriptActual()
    if (!actual) return
    fetch('/', { cache: 'no-store' })
      .then((r) => (r.ok ? r.text() : null))
      .then((html) => {
        const publicado = html && scriptDe(html)
        if (publicado && publicado !== actual) window.location.reload()
      })
      .catch(() => {})
  }, [location])

  return null
}

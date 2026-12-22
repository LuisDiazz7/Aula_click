import { useEffect, useRef, useState } from 'react'

const DURACION = 2200 // ms que tarda en subir el número

const reducirMovimiento = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Número que sube desde `desde` hasta `hasta` con una curva que frena al final.
function useConteo(desde, hasta, activo) {
  const [valor, setValor] = useState(activo && !reducirMovimiento() ? desde : hasta)
  useEffect(() => {
    if (!activo || reducirMovimiento()) return
    let frame
    const inicio = performance.now()
    const paso = (ahora) => {
      const t = Math.min(1, (ahora - inicio) / DURACION)
      const curva = 1 - Math.pow(1 - t, 4)
      setValor(desde + (hasta - desde) * curva)
      if (t < 1) frame = requestAnimationFrame(paso)
    }
    frame = requestAnimationFrame(paso)
    return () => cancelAnimationFrame(frame)
  }, [desde, hasta, activo])
  return valor
}

// Pantalla completa que revela el resultado recién entregado: el puntaje PAES (o la nota)
// sube con un anillo que se llena según el % de logro.
// `valor` y `minimo`/`maximo` definen la escala (100–1000 en PAES, 1–7 en nota).
export default function PuntajeRevelado({ valor, minimo, maximo, decimales = 0, etiqueta, detalle, mensaje, onCerrar }) {
  const actual = useConteo(minimo, valor, true)
  const [listo, setListo] = useState(reducirMovimiento())
  const boton = useRef(null)

  useEffect(() => {
    if (listo) return
    const t = setTimeout(() => setListo(true), DURACION)
    return () => clearTimeout(t)
  }, [listo])

  useEffect(() => {
    if (listo) boton.current?.focus()
  }, [listo])

  useEffect(() => {
    const alPresionar = (e) => e.key === 'Escape' && onCerrar()
    window.addEventListener('keydown', alPresionar)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', alPresionar)
      document.body.style.overflow = ''
    }
  }, [onCerrar])

  const radio = 88
  const circunferencia = 2 * Math.PI * radio
  const avance = (actual - minimo) / (maximo - minimo)
  const texto = decimales ? actual.toFixed(decimales).replace('.', ',') : Math.round(actual)
  const nivel = valor >= minimo + (maximo - minimo) * 0.7 ? 'alto' : valor >= minimo + (maximo - minimo) * 0.4 ? 'medio' : 'bajo'

  return (
    <div className="revelado" role="dialog" aria-modal="true" aria-labelledby="revelado-titulo">
      <div className={`revelado-tarjeta ${nivel} ${listo ? 'listo' : ''}`}>
        <p className="revelado-eyebrow" id="revelado-titulo">Tu resultado</p>

        <div className="revelado-anillo">
          <svg viewBox="0 0 200 200" aria-hidden="true">
            <circle className="revelado-pista" cx="100" cy="100" r={radio} />
            <circle
              className="revelado-progreso"
              cx="100"
              cy="100"
              r={radio}
              strokeDasharray={circunferencia}
              strokeDashoffset={circunferencia * (1 - avance)}
            />
          </svg>
          <div className="revelado-numero">
            <span className="revelado-valor" aria-live="polite">{listo ? (decimales ? valor.toFixed(decimales).replace('.', ',') : valor) : texto}</span>
            <span className="revelado-etiqueta">{etiqueta}</span>
          </div>
        </div>

        <div className="revelado-texto">
          {detalle && <p className="revelado-detalle">{detalle}</p>}
          {mensaje && <p className="revelado-mensaje">{mensaje}</p>}
        </div>

        <button ref={boton} type="button" className="btn btn-primary revelado-boton" onClick={onCerrar}>
          Ver mis respuestas
        </button>
      </div>
    </div>
  )
}

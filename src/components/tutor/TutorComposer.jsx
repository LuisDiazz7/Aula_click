import { useEffect, useRef, useState } from 'react'
import { IconSend } from '../../utils/icons'
import { escuchar, puedeEscuchar } from '../../utils/voz'

const ALTURA_MAXIMA = 160

function IconMic(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </svg>
  )
}

/**
 * Barra para escribir al tutor. Con micrófono, se puede dictar la pregunta;
 * con `autoEnviarDictado`, lo dictado se envía solo al terminar de hablar.
 */
export default function TutorComposer({
  onSend,
  onEscribir,
  onDictando,
  autoEnviarDictado = false,
  disabled = false,
}) {
  const [texto, setTexto] = useState('')
  const [dictando, setDictando] = useState(false)
  const [aviso, setAviso] = useState('')
  const ref = useRef(null)
  const detenerRef = useRef(null)
  const dictadoRef = useRef('')
  // Lo que se hace al terminar de dictar usa siempre las props más recientes.
  const ultimas = useRef({ onSend, autoEnviarDictado, disabled })
  useEffect(() => {
    ultimas.current = { onSend, autoEnviarDictado, disabled }
  })

  function ajustarAltura() {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, ALTURA_MAXIMA)}px`
  }

  useEffect(ajustarAltura, [texto])
  useEffect(() => {
    ref.current?.focus()
    return () => detenerRef.current?.()
  }, [])

  function cambiar(valor) {
    setTexto(valor)
    onEscribir?.(valor)
  }

  function enviar() {
    const limpio = texto.trim()
    if (!limpio || disabled) return
    detenerRef.current?.()
    onSend(limpio)
    cambiar('')
    requestAnimationFrame(ajustarAltura)
  }

  function manejarTecla(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      enviar()
    }
  }

  function alternarDictado() {
    if (dictando) {
      detenerRef.current?.()
      return
    }
    setAviso('')
    dictadoRef.current = ''
    setDictando(true)
    onDictando?.(true)
    detenerRef.current = escuchar({
      alTexto: (dicho) => {
        dictadoRef.current = dicho
        cambiar(dicho)
      },
      alError: setAviso,
      alTerminar: () => {
        detenerRef.current = null
        setDictando(false)
        onDictando?.(false)
        const dicho = dictadoRef.current.trim()
        const actuales = ultimas.current
        if (actuales.autoEnviarDictado && dicho && !actuales.disabled) {
          actuales.onSend(dicho)
          cambiar('')
        } else {
          ref.current?.focus()
        }
      },
    })
  }

  return (
    <div className="ti-composer-wrap">
      {aviso && (
        <p className="ti-aviso" role="alert">
          {aviso}
        </p>
      )}
      <div className={`ti-composer ${dictando ? 'dictando' : ''}`}>
        {puedeEscuchar && (
          <button
            type="button"
            className={`ti-mic ${dictando ? 'activo' : ''}`}
            onClick={alternarDictado}
            disabled={disabled && !dictando}
            aria-pressed={dictando}
            aria-label={dictando ? 'Dejar de dictar' : 'Dictar la pregunta con la voz'}
            title={dictando ? 'Dejar de dictar' : 'Dictar con la voz'}
          >
            <IconMic aria-hidden="true" />
          </button>
        )}
        <textarea
          ref={ref}
          rows={1}
          value={texto}
          onChange={(e) => cambiar(e.target.value)}
          onKeyDown={manejarTecla}
          placeholder={dictando ? 'Te escucho…' : 'Pregúntale algo al Tutor IA…'}
          aria-label="Pregúntale algo al Tutor IA"
          disabled={disabled && !dictando}
        />
        <button
          type="button"
          className="ti-enviar"
          onClick={enviar}
          disabled={disabled || !texto.trim()}
          aria-label="Enviar mensaje"
        >
          <IconSend aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

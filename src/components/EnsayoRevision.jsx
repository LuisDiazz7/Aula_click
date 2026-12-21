import { useState } from 'react'
import { IconCheck, IconX } from '../utils/icons'
import TextoLectura from './TextoLectura'

const LETRAS = ['A', 'B', 'C', 'D']

export function formatoTiempo(segundos) {
  if (!Number.isFinite(segundos)) return '—'
  const h = Math.floor(segundos / 3600)
  const m = Math.floor((segundos % 3600) / 60)
  const s = String(segundos % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`
}

function mensaje(pct) {
  if (pct === 100) return '¡Perfecto! Respondiste todo bien.'
  if (pct >= 70) return '¡Buen resultado! Revisa las preguntas malas para afinar detalles.'
  if (pct >= 40) return 'Vas bien encaminado. Lee la explicación de cada pregunta mala y vuelve a intentarlo.'
  return 'Sigue practicando: revisa las explicaciones y repasa las materias antes del próximo ensayo.'
}

function Pregunta({ r }) {
  const dada = r.respuesta_dada
  const correcta = r.respuesta_correcta
  const texto = (letra) => r[`alt_${letra.toLowerCase()}`]

  return (
    <li className={`ensayo-item ${r.es_correcta ? 'ok' : 'bad'}`}>
      <div className="ensayo-item-head">
        <span className="ensayo-item-num">Pregunta {r.orden}</span>
        <span className={`ensayo-estado ${r.es_correcta ? 'ok' : 'bad'}`}>
          {r.es_correcta ? <IconCheck aria-hidden="true" /> : <IconX aria-hidden="true" />}
          {r.es_correcta ? 'Buena' : dada ? 'Mala' : 'Sin responder'}
        </span>
      </div>
      <TextoLectura lectura={r.lecturas} />
      <h3>{r.enunciado}</h3>

      <ul className="ensayo-alternativas">
        {LETRAS.map((letra) => {
          const clase = letra === correcta ? 'correct' : letra === dada ? 'wrong' : ''
          return (
            <li key={letra} className={`option ensayo-alt ${clase}`}>
              <span className="option-letter">{letra}</span>
              <span className="option-text">{texto(letra)}</span>
              {letra === dada && <span className="ensayo-tu">Tu respuesta</span>}
            </li>
          )
        })}
      </ul>

      {!r.es_correcta && (
        <div className="ensayo-explicacion">
          <strong>¿Por qué?</strong>
          <p>
            {dada ? `Marcaste la ${dada}, pero ` : 'No respondiste esta pregunta. '}
            la respuesta correcta es la <b>{correcta}</b>: {texto(correcta)}.
          </p>
          {r.explicacion && <p>{r.explicacion}</p>}
        </div>
      )}
    </li>
  )
}

export default function EnsayoRevision({ ensayo }) {
  const [filtro, setFiltro] = useState('todas')
  const respuestas = ensayo.ensayo_respuestas || []
  const malas = respuestas.filter((r) => !r.es_correcta)
  const buenas = respuestas.filter((r) => r.es_correcta)
  const lista = filtro === 'malas' ? malas : filtro === 'buenas' ? buenas : respuestas
  const pct = ensayo.puntaje ?? 0

  return (
    <div className="ensayo-revision">
      <section className="ensayo-resumen">
        <div className={`result-circle ${pct === 100 ? 'perfect' : 'normal'}`}>
          <span className="result-number">{ensayo.correctas}/{ensayo.total_preguntas}</span>
          <span className="result-label">correctas</span>
        </div>
        <div>
          <h2>{pct}% de logro</h2>
          <p className="result-message">{mensaje(pct)}</p>
          <dl className="ensayo-datos">
            <div><dt>Buenas</dt><dd className="ok">{buenas.length}</dd></div>
            <div><dt>Malas</dt><dd className="bad">{malas.length}</dd></div>
            <div><dt>Tiempo</dt><dd>{formatoTiempo(ensayo.tiempo_segundos)}</dd></div>
          </dl>
        </div>
      </section>

      <div className="ensayo-filtros" role="tablist" aria-label="Filtrar preguntas">
        {[
          ['todas', `Todas (${respuestas.length})`],
          ['malas', `Malas (${malas.length})`],
          ['buenas', `Buenas (${buenas.length})`],
        ].map(([clave, etiqueta]) => (
          <button
            key={clave}
            role="tab"
            aria-selected={filtro === clave}
            className={`ensayo-filtro ${filtro === clave ? 'activo' : ''}`}
            onClick={() => setFiltro(clave)}
          >
            {etiqueta}
          </button>
        ))}
      </div>

      {lista.length === 0 ? (
        <p className="empty-state">
          {filtro === 'malas' ? '¡No tienes preguntas malas en este ensayo!' : 'No hay preguntas en esta categoría.'}
        </p>
      ) : (
        <ol className="ensayo-lista">
          {lista.map((r) => <Pregunta key={r.orden} r={r} />)}
        </ol>
      )}
    </div>
  )
}

import { useState } from 'react'
import { IconCheck, IconX } from '../utils/icons'
import { Link } from 'react-router-dom'
import TextoLectura from './TextoLectura'
import PuntajeRevelado from './PuntajeRevelado'
import { formatoNota, motivoFueraDeRanking, notaChilena, puntajePaes } from '../utils/puntaje'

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

// `revelar`: el ensayo se acaba de entregar; se muestra primero la animación del puntaje.
export default function EnsayoRevision({ ensayo, revelar = false, onRevelado }) {
  const [filtro, setFiltro] = useState('todas')
  const [revelando, setRevelando] = useState(revelar)
  const respuestas = ensayo.ensayo_respuestas || []
  const malas = respuestas.filter((r) => !r.es_correcta)
  const buenas = respuestas.filter((r) => r.es_correcta)
  const lista = filtro === 'malas' ? malas : filtro === 'buenas' ? buenas : respuestas
  const pct = ensayo.puntaje ?? 0
  const total = ensayo.total_preguntas
  const esPaes = Boolean(ensayo.prueba) || ensayo.titulo?.startsWith('Ensayo PAES')
  const puntaje = ensayo.puntaje_paes ?? puntajePaes(ensayo.correctas, total)
  const nota = notaChilena(ensayo.correctas, total)
  const fueraDeRanking = esPaes ? motivoFueraDeRanking(ensayo) : null

  return (
    <div className="ensayo-revision">
      {revelando && (
        <PuntajeRevelado
          valor={esPaes ? puntaje : nota}
          minimo={esPaes ? 100 : 1}
          maximo={esPaes ? 1000 : 7}
          decimales={esPaes ? 0 : 1}
          etiqueta={esPaes ? 'puntos PAES' : 'nota'}
          detalle={`${ensayo.correctas} de ${total} correctas · ${pct}% de logro`}
          mensaje={mensaje(pct)}
          onCerrar={() => {
            setRevelando(false)
            onRevelado?.()
          }}
        />
      )}
      <section className="ensayo-resumen">
        <div className={`result-circle ensayo-circulo-puntaje ${pct === 100 ? 'perfect' : 'normal'}`}>
          <span className="result-number">{esPaes ? puntaje : formatoNota(nota)}</span>
          <span className="result-label">{esPaes ? 'puntos PAES' : 'nota'}</span>
        </div>
        <div>
          <h2>{ensayo.correctas} de {total} correctas · {pct}% de logro</h2>
          <p className="result-message">{mensaje(pct)}</p>
          <p className="ensayo-escala">
            {esPaes
              ? 'Puntaje estimado en escala PAES (100 a 1000), proporcional a tus respuestas buenas.'
              : 'Nota en escala 1,0 a 7,0, con 60 % de exigencia.'}
          </p>
          <dl className="ensayo-datos">
            <div><dt>Buenas</dt><dd className="ok">{buenas.length}</dd></div>
            <div><dt>Malas</dt><dd className="bad">{malas.length}</dd></div>
            <div><dt>Tiempo</dt><dd>{formatoTiempo(ensayo.tiempo_segundos)}</dd></div>
            {esPaes && <div><dt>Nota</dt><dd>{formatoNota(nota)}</dd></div>}
          </dl>
          {esPaes && ensayo.prueba && (
            <p className="ensayo-ranking-nota">
              {fueraDeRanking || 'Este ensayo cuenta para el ranking: si es tu mejor puntaje, aparecerá ahí.'}{' '}
              <Link to={`/ranking?prueba=${ensayo.prueba}`}>Ver ranking →</Link>
            </p>
          )}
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

export default function TextoLectura({ lectura, abierto = false }) {
  if (!lectura) return null
  return (
    <details className="ensayo-lectura" open={abierto}>
      <summary>{abierto ? lectura.titulo : `Ver el texto: ${lectura.titulo}`}</summary>
      <div className="ensayo-lectura-texto" tabIndex={0} role="region" aria-label={`Texto: ${lectura.titulo}`}>
        {lectura.texto}
      </div>
    </details>
  )
}

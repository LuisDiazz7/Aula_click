// Lista de contenidos de un ensayo agrupados (ejes, unidades o tipos de texto) para elegir
// cuáles entran. `grupos` = [{ clave, nombre, items: [{ clave, nombre, preguntas }] }];
// `seleccion` = Set de claves de items; `onChange` recibe un Set nuevo.
export default function ContenidosSelector({ grupos, seleccion, onChange }) {
  const conPreguntas = (items) => items.filter((it) => it.preguntas > 0)

  function cambiar(claves, marcar) {
    const nueva = new Set(seleccion)
    for (const c of claves) {
      if (marcar) nueva.add(c)
      else nueva.delete(c)
    }
    onChange(nueva)
  }

  const todos = grupos.flatMap((g) => conPreguntas(g.items).map((it) => it.clave))
  const elegidos = todos.filter((c) => seleccion.has(c)).length

  return (
    <fieldset className="field contenidos-selector">
      <legend>Contenidos que entran</legend>
      <div className="modulos-barra">
        <span>
          <strong>{elegidos}</strong> de {todos.length} contenidos
        </span>
        <span className="modulos-barra-acciones">
          <button type="button" className="btn-link" onClick={() => cambiar(todos, true)}>
            Marcar todos
          </button>
          <button type="button" className="btn-link" onClick={() => cambiar(todos, false)}>
            Quitar todos
          </button>
        </span>
      </div>

      <div className="contenidos-grupos">
        {grupos.map((g) => {
          const claves = conPreguntas(g.items).map((it) => it.clave)
          const marcados = claves.filter((c) => seleccion.has(c)).length
          const estado = marcados === 0 ? 'ninguno' : marcados === claves.length ? 'todos' : 'algunos'
          return (
            <details key={g.clave} className="contenidos-grupo">
              <summary>
                <span className="contenidos-grupo-nombre">{g.nombre}</span>
                <span className={`contenidos-grupo-cuenta ${estado}`}>
                  {claves.length ? `${marcados} de ${claves.length}` : 'Sin preguntas aún'}
                </span>
              </summary>
              {claves.length > 0 && (
                <div className="contenidos-grupo-acciones">
                  <button type="button" className="btn-link" onClick={() => cambiar(claves, estado !== 'todos')}>
                    {estado === 'todos' ? 'Quitar este grupo' : 'Marcar todo el grupo'}
                  </button>
                </div>
              )}
              <ul>
                {g.items.map((it) => {
                  const vacio = it.preguntas === 0
                  const activo = !vacio && seleccion.has(it.clave)
                  return (
                    <li key={it.clave}>
                      <label className={`modulo-opcion contenido-opcion ${activo ? 'activo' : ''} ${vacio ? 'vacio' : ''}`}>
                        <input
                          type="checkbox"
                          checked={activo}
                          disabled={vacio}
                          onChange={() => cambiar([it.clave], !activo)}
                        />
                        <span className="modulo-check" aria-hidden="true" />
                        <span className="modulo-nombre">{it.nombre}</span>
                        <span className="modulo-horas">
                          {vacio ? 'Sin preguntas' : `${it.preguntas} preg.`}
                        </span>
                      </label>
                    </li>
                  )
                })}
              </ul>
            </details>
          )
        })}
      </div>
    </fieldset>
  )
}

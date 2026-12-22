import { useEffect, useMemo, useRef, useState } from 'react'
import { getModulosEspecialidad } from '../services/tpService'
import { agruparModulos, modulosAplicables, totalHoras } from '../utils/modulosTP'

// Lista de módulos oficiales de una especialidad para elegir cuáles estudiar.
// `valor` = ids elegidos; `onChange` recibe la nueva lista de ids.
// Al cambiar de especialidad, mención o curso se marcan los módulos que le corresponden.
// `curso` = '3° medio' | '4° medio' | null (null muestra ambos cursos).
export default function ModulosSelector({ idEspecialidad, idMencion, curso = null, menciones = [], valor, onChange }) {
  const [modulos, setModulos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [fallo, setFallo] = useState('')
  const ultimaClave = useRef(null)

  useEffect(() => {
    if (!idEspecialidad) return
    let vigente = true
    setCargando(true)
    setFallo('')
    getModulosEspecialidad(idEspecialidad).then(({ data, error }) => {
      if (!vigente) return
      if (error) setFallo('No se pudieron cargar los módulos de la especialidad.')
      setModulos(data || [])
      setCargando(false)
    })
    return () => { vigente = false }
  }, [idEspecialidad])

  const aplicables = useMemo(() => modulosAplicables(modulos, idMencion, curso), [modulos, idMencion, curso])

  // Marca por defecto los módulos que corresponden. Si ya había una elección válida
  // (por ejemplo, al editar el perfil), se respeta la primera vez.
  useEffect(() => {
    if (cargando || !modulos.length) return
    const clave = `${idEspecialidad}-${idMencion || ''}-${curso || ''}`
    if (ultimaClave.current === clave) return
    const ids = new Set(aplicables.map((m) => m.id))
    const eleccionValida = ultimaClave.current === null && valor.length > 0 && valor.every((id) => ids.has(id))
    ultimaClave.current = clave
    if (!eleccionValida) onChange(aplicables.map((m) => m.id))
  }, [cargando, modulos, aplicables, idEspecialidad, idMencion, curso, valor, onChange])

  if (!idEspecialidad) return null
  if (cargando) return <p className="muted">Cargando módulos...</p>
  if (fallo) return <p className="form-error">{fallo}</p>
  if (!modulos.length) return null

  const elegidos = new Set(valor)
  const seleccion = aplicables.filter((m) => elegidos.has(m.id))
  const grupos = agruparModulos(aplicables, menciones, idMencion)
  const faltaMencion = menciones.length > 0 && !idMencion && curso !== '3° medio'

  function alternar(id) {
    onChange(elegidos.has(id) ? valor.filter((v) => v !== id) : [...valor, id])
  }

  return (
    <fieldset className="modulos-selector">
      <legend>¿Qué módulos quieres estudiar?</legend>
      <p className="modulos-ayuda">
        Son los módulos oficiales de tu especialidad{curso ? ` para ${curso}` : ''}, según el programa del
        Mineduc. Marcamos los que te corresponden: desmarca los que no quieras ver por ahora.
      </p>

      <div className="modulos-barra">
        <span>
          <strong>{seleccion.length}</strong> de {aplicables.length} módulos
          {totalHoras(seleccion) > 0 && <> · {totalHoras(seleccion)} horas pedagógicas</>}
        </span>
        <span className="modulos-barra-acciones">
          <button type="button" className="btn-link" onClick={() => onChange(aplicables.map((m) => m.id))}>
            Marcar todos
          </button>
          <button type="button" className="btn-link" onClick={() => onChange([])}>
            Quitar todos
          </button>
        </span>
      </div>

      {grupos.map((g) => (
        <div key={g.clave} className="modulos-grupo">
          <h4>
            {g.titulo}
            {g.detalle && <span>{g.detalle}</span>}
          </h4>
          <ul>
            {g.modulos.map((m) => (
              <li key={m.id}>
                <label className={`modulo-opcion ${elegidos.has(m.id) ? 'activo' : ''}`}>
                  <input type="checkbox" checked={elegidos.has(m.id)} onChange={() => alternar(m.id)} />
                  <span className="modulo-check" aria-hidden="true" />
                  <span className="modulo-texto">
                    <span className="modulo-nombre">{m.nombre}</span>
                    {m.descripcion && <span className="modulo-desc">{m.descripcion}</span>}
                  </span>
                  {m.horas && <span className="modulo-horas">{m.horas} h</span>}
                </label>
              </li>
            ))}
          </ul>
        </div>
      ))}

      {faltaMencion && (
        <p className="modulos-ayuda">En 4° medio se suman los módulos de tu mención: elígela arriba para verlos.</p>
      )}
    </fieldset>
  )
}

import { useEffect, useMemo, useState } from 'react'
import { getSectoresTP } from '../services/tpService'
import ModulosSelector from './ModulosSelector'

// Selector en cascada: sector económico → especialidad → mención (si la especialidad tiene)
// y, con `conModulos`, los módulos oficiales que el estudiante quiere estudiar.
// `valor` = { idEspecialidad, idMencion, modulos }; `onChange` recibe el mismo formato.
// `curso` ('3° medio' | '4° medio' | null): en 3° medio no se pide mención, que se define en 4°.
export default function EspecialidadSelector({ valor, onChange, conModulos = false, curso = null }) {
  const [sectores, setSectores] = useState([])
  const [cargando, setCargando] = useState(true)
  const [fallo, setFallo] = useState('')
  const [idSector, setIdSector] = useState('')

  useEffect(() => {
    ;(async () => {
      const { data, error } = await getSectoresTP()
      if (error) setFallo('No se pudieron cargar las especialidades.')
      setSectores(data || [])
      setCargando(false)
    })()
  }, [])

  // Al cargar, si ya hay una especialidad elegida, se preselecciona su sector.
  useEffect(() => {
    if (!valor.idEspecialidad || idSector) return
    const sector = sectores.find((s) =>
      s.especialidades_tp.some((e) => String(e.id) === String(valor.idEspecialidad)),
    )
    if (sector) setIdSector(String(sector.id))
  }, [sectores, valor.idEspecialidad, idSector])

  const sector = useMemo(() => sectores.find((s) => String(s.id) === idSector), [sectores, idSector])
  const especialidad = sector?.especialidades_tp.find((e) => String(e.id) === String(valor.idEspecialidad))
  const menciones = especialidad?.menciones_tp ?? []
  const pideMencion = menciones.length > 0 && curso !== '3° medio'

  if (cargando) return <p className="muted">Cargando especialidades...</p>
  if (fallo) return <p className="form-error">{fallo}</p>

  return (
    <div className="tp-selector">
      <div className="field">
        <label htmlFor="sector">Sector económico</label>
        <select
          id="sector"
          value={idSector}
          onChange={(e) => {
            setIdSector(e.target.value)
            onChange({ idEspecialidad: '', idMencion: '', modulos: [] })
          }}
          required
        >
          <option value="">Selecciona un sector</option>
          {sectores.map((s) => (
            <option key={s.id} value={s.id}>{s.nombre}</option>
          ))}
        </select>
      </div>

      {sector && (
        <div className="field">
          <label htmlFor="especialidad">Especialidad</label>
          <select
            id="especialidad"
            value={valor.idEspecialidad}
            onChange={(e) => onChange({ idEspecialidad: e.target.value, idMencion: '', modulos: [] })}
            required
          >
            <option value="">Selecciona tu especialidad</option>
            {sector.especialidades_tp.map((e) => (
              <option key={e.id} value={e.id}>{e.nombre}</option>
            ))}
          </select>
          {especialidad?.descripcion && <small>{especialidad.descripcion}</small>}
        </div>
      )}

      {pideMencion && (
        <div className="field">
          <label htmlFor="mencion">Mención</label>
          <select
            id="mencion"
            value={valor.idMencion}
            onChange={(e) => onChange({ ...valor, idMencion: e.target.value })}
          >
            <option value="">Aún no la elijo</option>
            {menciones.map((m) => (
              <option key={m.id} value={m.id}>{m.nombre}</option>
            ))}
          </select>
          <small>{curso ? 'En 4° medio estudias los módulos de tu mención.' : 'La mención se define en 4° medio; puedes dejarla para después.'}</small>
        </div>
      )}

      {conModulos && especialidad && (
        <ModulosSelector
          idEspecialidad={especialidad.id}
          idMencion={pideMencion ? valor.idMencion : ''}
          curso={curso}
          menciones={menciones}
          valor={valor.modulos || []}
          onChange={(modulos) => onChange({ ...valor, modulos })}
        />
      )}
    </div>
  )
}

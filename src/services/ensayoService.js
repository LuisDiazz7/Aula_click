import { supabase } from './supabase'
import { PRUEBAS_PAES } from '../data/pruebasPaes'
import { elegirPorLectura, elegirPorTema, mezclar } from '../utils/seleccionEnsayo'
import { puntajePaes } from '../utils/puntaje'

const CAMPOS_PREGUNTA = 'id, enunciado, alt_a, alt_b, alt_c, alt_d, respuesta_correcta, retroalimentacion'

// Banco de preguntas disponible para un ensayo.
// tipo 'asignatura': ejercicios de todos los temas de esa asignatura.
// tipo 'especialidad': preguntas de la especialidad técnico-profesional.
// tipo 'paes': preguntas de los temas de esa prueba, o textos completos en Competencia Lectora.
// `filtro` limita el banco a los contenidos elegidos: { temas: [ids] } o { lecturas: [ids] }.
async function getBanco(tipo, id, filtro = {}) {
  if (tipo === 'paes') {
    const prueba = PRUEBAS_PAES[id]
    if (prueba.lecturas) {
      let consulta = supabase
        .from('preguntas_lectura')
        .select(`${CAMPOS_PREGUNTA}, orden, id_lectura, lecturas!inner ( titulo, tipo, texto )`)
      if (filtro.lecturas?.length) consulta = consulta.in('id_lectura', filtro.lecturas)
      const { data, error } = await consulta
      if (error) return { error: error.message }
      return { data: (data || []).map((p) => ({ ...p, origen: 'lectura', tema: p.lecturas.tipo })) }
    }
    // Solo se aceptan temas que pertenezcan a la prueba.
    const temas = filtro.temas?.length ? filtro.temas.filter((t) => prueba.temas.includes(t)) : prueba.temas
    return ejerciciosDeTemas(temas)
  }

  if (tipo === 'especialidad') {
    const { data, error } = await supabase
      .from('preguntas_tp')
      .select(CAMPOS_PREGUNTA)
      .eq('id_especialidad', id)
    if (error) return { error: error.message }
    return { data: (data || []).map((p) => ({ ...p, origen: 'tp' })) }
  }

  if (filtro.temas?.length) return ejerciciosDeTemas(filtro.temas)

  const { data, error } = await supabase
    .from('ejercicios')
    .select(`${CAMPOS_PREGUNTA}, id_tema, temas!inner ( nombre, ramas!inner ( id_asignatura ) )`)
    .eq('temas.ramas.id_asignatura', id)
  if (error) return { error: error.message }
  return { data: (data || []).map((p) => ({ ...p, origen: 'ejercicio', tema: p.temas?.nombre })) }
}

async function ejerciciosDeTemas(temas) {
  const { data, error } = await supabase
    .from('ejercicios')
    .select(`${CAMPOS_PREGUNTA}, id_tema, temas ( nombre )`)
    .in('id_tema', temas)
  if (error) return { error: error.message }
  return { data: (data || []).map((p) => ({ ...p, origen: 'ejercicio', tema: p.temas?.nombre })) }
}

// Cuántas preguntas hay por tema, para mostrar cuántas aporta cada contenido.
async function conteoPorTema(temas) {
  if (!temas.length) return {}
  const { data, error } = await supabase.from('ejercicios').select('id_tema').in('id_tema', temas)
  if (error) return null
  const conteo = {}
  for (const { id_tema } of data || []) conteo[id_tema] = (conteo[id_tema] || 0) + 1
  return conteo
}

// Contenidos que se pueden elegir para un ensayo, agrupados y con cuántas preguntas aporta cada uno.
// Devuelve { grupos: [{ clave, nombre, items: [{ clave, nombre, temas?, lecturas?, preguntas }] }] }.
// Las especialidades técnico-profesionales no tienen contenidos para elegir (grupos vacío).
export async function getContenidosEnsayo(tipo, id) {
  if (tipo === 'especialidad') return { data: { grupos: [] } }

  if (tipo === 'paes' && PRUEBAS_PAES[id].lecturas) {
    const { data, error } = await supabase
      .from('lecturas')
      .select('id, titulo, tipo, preguntas_lectura ( count )')
      .order('id')
    if (error) return { error: error.message }
    const grupos = new Map()
    for (const l of data || []) {
      const [clase, detalle] = l.tipo.split(':')
      const nombre = clase.trim().toLowerCase().startsWith('texto literario') ? 'Textos literarios' : 'Textos no literarios'
      if (!grupos.has(nombre)) grupos.set(nombre, { clave: nombre, nombre, items: [] })
      grupos.get(nombre).items.push({
        clave: `l${l.id}`,
        nombre: `${l.titulo}${detalle ? ` (${detalle.trim()})` : ''}`,
        lecturas: [l.id],
        preguntas: l.preguntas_lectura?.[0]?.count ?? 0,
      })
    }
    return { data: { grupos: [...grupos.values()] } }
  }

  let grupos
  if (tipo === 'paes') {
    grupos = PRUEBAS_PAES[id].ejes.map((eje, i) => ({
      clave: `e${i}`,
      nombre: eje.nombre,
      items: eje.contenidos.map((c, k) => ({ clave: `e${i}-${k}`, nombre: c.nombre, temas: c.temas })),
    }))
  } else {
    const { data, error } = await supabase
      .from('ramas')
      .select('id, nombre, temas ( id, nombre )')
      .eq('id_asignatura', id)
      .order('id')
    if (error) return { error: error.message }
    grupos = (data || []).map((r) => ({
      clave: `r${r.id}`,
      nombre: r.nombre,
      items: (r.temas || []).map((t) => ({ clave: `t${t.id}`, nombre: t.nombre, temas: [t.id] })),
    }))
  }

  const conteo = await conteoPorTema([...new Set(grupos.flatMap((g) => g.items.flatMap((it) => it.temas)))])
  if (!conteo) return { error: 'No se pudieron contar las preguntas.' }
  for (const g of grupos) {
    for (const it of g.items) it.preguntas = it.temas.reduce((suma, t) => suma + (conteo[t] || 0), 0)
  }
  return { data: { grupos, conteo } }
}

export async function contarBanco(tipo, id) {
  if (tipo === 'paes') {
    const prueba = PRUEBAS_PAES[id]
    const base = supabase
      .from(prueba.lecturas ? 'preguntas_lectura' : 'ejercicios')
      .select('id', { count: 'exact', head: true })
    const { count, error } = await (prueba.lecturas ? base : base.in('id_tema', prueba.temas))
    if (error) return { count: 0, error: error.message }
    return { count: count ?? 0 }
  }

  const tabla = tipo === 'especialidad' ? 'preguntas_tp' : 'ejercicios'
  let consulta = supabase.from(tabla).select(
    tipo === 'especialidad' ? 'id' : 'id, temas!inner ( ramas!inner ( id_asignatura ) )',
    { count: 'exact', head: true },
  )
  consulta = tipo === 'especialidad'
    ? consulta.eq('id_especialidad', id)
    : consulta.eq('temas.ramas.id_asignatura', id)
  const { count, error } = await consulta
  if (error) return { count: 0, error: error.message }
  return { count: count ?? 0 }
}

// Arma un ensayo con `cantidad` preguntas al azar del banco (limitado a los contenidos de
// `filtro`). Los ensayos PAES reparten las preguntas entre los temas o entre textos completos.
export async function armarEnsayo(tipo, id, cantidad, filtro = {}) {
  const { data, error } = await getBanco(tipo, id, filtro)
  if (error) return { error }
  if (!data.length) return { error: 'Aún no hay preguntas disponibles para los contenidos elegidos.' }
  if (tipo === 'paes') {
    const elegir = PRUEBAS_PAES[id].lecturas ? elegirPorLectura : elegirPorTema
    return { data: elegir(data, cantidad) }
  }
  if (tipo === 'asignatura') return { data: elegirPorTema(data, cantidad) }
  return { data: mezclar(data).slice(0, cantidad) }
}

// Guarda el ensayo y el detalle de cada respuesta. Si falla el detalle, borra el ensayo
// para no dejar un registro a medias.
export async function guardarEnsayo({ idUsuario, tipo, idReferencia, titulo, preguntas, respuestas, tiempoSegundos, personalizado = false }) {
  const detalle = preguntas.map((p, i) => ({
    orden: i + 1,
    origen: p.origen,
    id_pregunta: p.id,
    enunciado: p.enunciado,
    alt_a: p.alt_a,
    alt_b: p.alt_b,
    alt_c: p.alt_c,
    alt_d: p.alt_d,
    respuesta_correcta: p.respuesta_correcta,
    respuesta_dada: respuestas[i] ?? null,
    es_correcta: respuestas[i] === p.respuesta_correcta,
    explicacion: p.retroalimentacion ?? null,
    ...(p.id_lectura ? { id_lectura: p.id_lectura } : {}),
  }))
  const correctas = detalle.filter((d) => d.es_correcta).length
  const total = detalle.length
  // Un ensayo PAES se guarda como ensayo de la asignatura a la que pertenece la prueba.
  const idAsignatura = tipo === 'paes' ? PRUEBAS_PAES[idReferencia].idAsignatura : idReferencia

  const fila = {
    id_usuario: idUsuario,
    tipo: tipo === 'especialidad' ? 'especialidad' : 'asignatura',
    id_asignatura: tipo === 'especialidad' ? null : idAsignatura,
    id_especialidad: tipo === 'especialidad' ? idReferencia : null,
    titulo,
    total_preguntas: total,
    correctas,
    puntaje: total ? Math.round((correctas / total) * 100) : 0,
    tiempo_segundos: tiempoSegundos,
  }
  const puntaje = {
    prueba: tipo === 'paes' ? idReferencia : null,
    personalizado,
    puntaje_paes: puntajePaes(correctas, total),
  }
  const insertar = (datos) => supabase.from('ensayos').insert(datos).select('id').single()
  let { data: ensayo, error } = await insertar({ ...fila, ...puntaje })
  // Sin la migración 0014 la tabla aún no tiene las columnas del puntaje PAES.
  if (faltaColumna(error)) ({ data: ensayo, error } = await insertar(fila))

  if (error) return { error: error.message }

  const { error: errorDetalle } = await supabase
    .from('ensayo_respuestas')
    .insert(detalle.map((d) => ({ ...d, id_ensayo: ensayo.id })))

  if (errorDetalle) {
    await supabase.from('ensayos').delete().eq('id', ensayo.id)
    return { error: errorDetalle.message }
  }

  return { data: { id: ensayo.id } }
}

const faltaColumna = (error) => ['42703', 'PGRST204'].includes(error?.code)

const CAMPOS_ENSAYO = 'id, tipo, titulo, total_preguntas, correctas, puntaje, tiempo_segundos, fecha'
const CAMPOS_PUNTAJE = ', prueba, personalizado, puntaje_paes'

export async function getEnsayosPasados(idUsuario) {
  const consultar = (campos) =>
    supabase.from('ensayos').select(campos).eq('id_usuario', idUsuario).order('fecha', { ascending: false })

  let { data, error } = await consultar(CAMPOS_ENSAYO + CAMPOS_PUNTAJE)
  if (faltaColumna(error)) ({ data, error } = await consultar(CAMPOS_ENSAYO))
  if (error) return { error: error.message }
  return { data }
}

// Top 100 de una prueba PAES (más la fila del propio estudiante si está más abajo).
export async function getRanking(prueba) {
  const { data, error } = await supabase.rpc('ranking_paes', { p_prueba: prueba })
  if (error) return { error: error.message, codigo: error.code }
  return { data: data || [] }
}

export async function getEnsayo(idEnsayo) {
  let res = await consultarEnsayo(idEnsayo, CAMPOS_ENSAYO + CAMPOS_PUNTAJE)
  if (faltaColumna(res.error)) res = await consultarEnsayo(idEnsayo, CAMPOS_ENSAYO)
  if (res.error) return { error: res.error.message }
  return { data: res.data }
}

function consultarEnsayo(idEnsayo, campos) {
  return supabase
    .from('ensayos')
    .select(`
      ${campos},
      ensayo_respuestas ( id, orden, enunciado, alt_a, alt_b, alt_c, alt_d, respuesta_correcta, respuesta_dada, es_correcta, explicacion, lecturas ( titulo, texto ) )
    `)
    .eq('id', idEnsayo)
    .order('orden', { referencedTable: 'ensayo_respuestas' })
    .single()
}

export async function eliminarEnsayo(idEnsayo) {
  const { error } = await supabase.from('ensayos').delete().eq('id', idEnsayo)
  if (error) return { error: error.message }
  return { success: true }
}

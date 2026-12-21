import { supabase } from './supabase'
import { PRUEBAS_PAES } from '../data/pruebasPaes'
import { elegirPorLectura, elegirPorTema, mezclar } from '../utils/seleccionEnsayo'

const CAMPOS_PREGUNTA = 'id, enunciado, alt_a, alt_b, alt_c, alt_d, respuesta_correcta, retroalimentacion'

// Banco de preguntas disponible para un ensayo.
// tipo 'asignatura': ejercicios de todos los temas de esa asignatura.
// tipo 'especialidad': preguntas de la especialidad técnico-profesional.
// tipo 'paes': preguntas de los temas de esa prueba, o textos completos en Competencia Lectora.
async function getBanco(tipo, id) {
  if (tipo === 'paes') {
    const prueba = PRUEBAS_PAES[id]
    if (prueba.lecturas) {
      const { data, error } = await supabase
        .from('preguntas_lectura')
        .select(`${CAMPOS_PREGUNTA}, orden, id_lectura, lecturas!inner ( titulo, tipo, texto )`)
      if (error) return { error: error.message }
      return { data: (data || []).map((p) => ({ ...p, origen: 'lectura', tema: p.lecturas.tipo })) }
    }
    const { data, error } = await supabase
      .from('ejercicios')
      .select(`${CAMPOS_PREGUNTA}, id_tema, temas ( nombre )`)
      .in('id_tema', prueba.temas)
    if (error) return { error: error.message }
    return { data: (data || []).map((p) => ({ ...p, origen: 'ejercicio', tema: p.temas?.nombre })) }
  }

  if (tipo === 'especialidad') {
    const { data, error } = await supabase
      .from('preguntas_tp')
      .select(CAMPOS_PREGUNTA)
      .eq('id_especialidad', id)
    if (error) return { error: error.message }
    return { data: (data || []).map((p) => ({ ...p, origen: 'tp' })) }
  }

  const { data, error } = await supabase
    .from('ejercicios')
    .select(`${CAMPOS_PREGUNTA}, temas!inner ( nombre, ramas!inner ( id_asignatura ) )`)
    .eq('temas.ramas.id_asignatura', id)
  if (error) return { error: error.message }
  return { data: (data || []).map((p) => ({ ...p, origen: 'ejercicio', tema: p.temas?.nombre })) }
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

// Arma un ensayo con `cantidad` preguntas al azar del banco. Los ensayos PAES reparten
// las preguntas entre los temas de la prueba o entre textos completos.
export async function armarEnsayo(tipo, id, cantidad) {
  const { data, error } = await getBanco(tipo, id)
  if (error) return { error }
  if (!data.length) return { error: 'Aún no hay preguntas disponibles para este ensayo.' }
  if (tipo === 'paes') {
    const elegir = PRUEBAS_PAES[id].lecturas ? elegirPorLectura : elegirPorTema
    return { data: elegir(data, cantidad) }
  }
  return { data: mezclar(data).slice(0, cantidad) }
}

// Guarda el ensayo y el detalle de cada respuesta. Si falla el detalle, borra el ensayo
// para no dejar un registro a medias.
export async function guardarEnsayo({ idUsuario, tipo, idReferencia, titulo, preguntas, respuestas, tiempoSegundos }) {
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

  const { data: ensayo, error } = await supabase
    .from('ensayos')
    .insert({
      id_usuario: idUsuario,
      tipo: tipo === 'especialidad' ? 'especialidad' : 'asignatura',
      id_asignatura: tipo === 'especialidad' ? null : idAsignatura,
      id_especialidad: tipo === 'especialidad' ? idReferencia : null,
      titulo,
      total_preguntas: total,
      correctas,
      puntaje: total ? Math.round((correctas / total) * 100) : 0,
      tiempo_segundos: tiempoSegundos,
    })
    .select('id')
    .single()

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

export async function getEnsayosPasados(idUsuario) {
  const { data, error } = await supabase
    .from('ensayos')
    .select('id, tipo, titulo, total_preguntas, correctas, puntaje, tiempo_segundos, fecha')
    .eq('id_usuario', idUsuario)
    .order('fecha', { ascending: false })

  if (error) return { error: error.message }
  return { data }
}

export async function getEnsayo(idEnsayo) {
  const { data, error } = await supabase
    .from('ensayos')
    .select(`
      id, tipo, titulo, total_preguntas, correctas, puntaje, tiempo_segundos, fecha,
      ensayo_respuestas ( id, orden, enunciado, alt_a, alt_b, alt_c, alt_d, respuesta_correcta, respuesta_dada, es_correcta, explicacion, lecturas ( titulo, texto ) )
    `)
    .eq('id', idEnsayo)
    .order('orden', { referencedTable: 'ensayo_respuestas' })
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function eliminarEnsayo(idEnsayo) {
  const { error } = await supabase.from('ensayos').delete().eq('id', idEnsayo)
  if (error) return { error: error.message }
  return { success: true }
}

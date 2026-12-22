// Genera el material de estudio de los módulos técnico-profesionales a partir de scripts/tp/material/:
//  - supabase/migrations/0015_material_tp.sql: un tema por módulo, con videos, PDFs y ejercitación,
//    y el enlace de cada módulo (materias_tp.id_tema) a su tema.
//  - public/materiales/<slug>/guia.pdf y ejercicios.pdf de cada módulo.
// Uso: node scripts/generar-material-tp.mjs
import { mkdirSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { Documento } from './pdf/documento.mjs'
import { mezclarAlternativas } from './pdf/mezclar.mjs'
import { SECTORES } from './tp/catalogo.mjs'
import { MODULOS_TP, MODULO_COMUN } from './tp/modulos.mjs'
import { MATERIAL_TP } from './tp/material/index.mjs'
import VIDEOS from './tp/material/videos.mjs'

// Debe coincidir con ID_ASIGNATURA_TP y la regla de ramas de src/utils/modulosTP.js.
const ID_ASIGNATURA_TP = 6
const ID_RAMA_COMUN = 100
const ramaDe = (idEspecialidad) => ID_RAMA_COMUN + idEspecialidad
const PRIMER_TEMA = 1001
const PREGUNTAS = 6
const PIE = 'Aula Click · Formación técnico-profesional'

const txt = (s) => (s == null ? 'NULL' : `'${String(s).replace(/'/g, "''")}'`)
const filas = (lista) => lista.map((f) => `  (${f.join(', ')})`).join(',\n')
const catalogo = SECTORES.flatMap((s) => s.especialidades)

// ---------- Preparar los módulos ----------
const ramas = [[ID_RAMA_COMUN, 'Módulo común']]
const temas = []
let siguiente = PRIMER_TEMA

for (const grupo of MATERIAL_TP) {
  const esp = grupo.especialidad ? catalogo.find((c) => c.nombre === grupo.especialidad) : null
  if (grupo.especialidad && !esp) throw new Error(`Especialidad sin catálogo: ${grupo.especialidad}`)
  if (esp) ramas.push([ramaDe(esp.id), esp.nombre])
  const oficiales = esp ? MODULOS_TP.find((m) => m.especialidad === esp.nombre).modulos : [MODULO_COMUN]

  for (const m of grupo.modulos) {
    const oficial = oficiales.find(([nombre]) => nombre === m.modulo)
    if (!oficial) throw new Error(`Módulo que no está en el programa oficial: ${m.modulo}`)
    const [, , curso, mencion] = oficial
    if (m.ejercicios.length !== PREGUNTAS) throw new Error(`${m.slug}: se esperaban ${PREGUNTAS} ejercicios`)
    const videos = VIDEOS[m.slug] ?? []
    if (videos.length < 2) throw new Error(`${m.slug}: faltan videos`)
    temas.push({
      ...m,
      id: siguiente++,
      rama: esp ? ramaDe(esp.id) : ID_RAMA_COMUN,
      idEspecialidad: esp?.id ?? null,
      etiqueta: esp
        ? `${esp.nombre} · ${curso}${mencion ? ` · Mención ${mencion}` : ''}`
        : 'Módulo común a todas las especialidades · 4° medio',
      area: esp ? esp.nombre : 'Técnico-Profesional',
      videos,
      // Formato de mezclarAlternativas: la primera alternativa es la correcta.
      ejercicios: m.ejercicios.map(([enunciado, alternativas, explicacion]) => [enunciado, alternativas, 'A', explicacion]),
    })
  }
}

// ---------- PDFs ----------
function crearGuia(t) {
  const doc = new Documento({ titulo: `Guía: ${t.modulo}`, subtitulo: `${t.area.toUpperCase()} · GUÍA DE ESTUDIO`, pie: PIE })
  doc.parrafo(t.etiqueta, { tamano: 10, negrita: true, color: [0.39, 0.45, 0.55], despues: 4 })
  doc.titulo2('¿De qué trata?')
  doc.parrafo(t.resumen)
  doc.titulo2('Conceptos clave')
  doc.vinetas(t.claves)
  doc.titulo2('Consejo')
  doc.recuadro(null, t.consejo)
  doc.titulo2('Para seguir practicando')
  doc.parrafo('Descarga el PDF de ejercicios de este módulo, revisa los videos en Aula Click y luego resuelve la ejercitación en línea para medir tu avance.')
  return doc.aBuffer()
}

function crearEjercicios(t) {
  const preguntas = mezclarAlternativas(t)
  const doc = new Documento({ titulo: `Ejercicios: ${t.modulo}`, subtitulo: `${t.area.toUpperCase()} · EJERCITACIÓN`, pie: PIE })
  doc.parrafo(t.etiqueta, { tamano: 10, negrita: true, color: [0.39, 0.45, 0.55], despues: 4 })
  doc.recuadro(
    'Instrucciones',
    `Este documento contiene ${preguntas.length} preguntas de selección múltiple con 4 alternativas. Solo una es correcta. ` +
      'Respóndelas sin mirar la pauta y luego revisa tus resultados en la última página.',
  )
  doc.titulo2('Preguntas')
  preguntas.forEach((p, i) => doc.pregunta(i + 1, p.enunciado, p.alternativas))
  doc.nuevaPagina()
  doc.titulo2('Pauta de respuestas')
  preguntas.forEach((p, i) => {
    doc.parrafo(`${i + 1}. Alternativa ${p.letra}`, { negrita: true, despues: 0 })
    doc.parrafo(p.explicacion, { tamano: 10.5, sangria: 16, color: [0.2, 0.25, 0.33], despues: 6 })
  })
  return doc.aBuffer()
}

for (const t of temas) {
  const dir = join(resolve('public/materiales'), t.slug)
  mkdirSync(dir, { recursive: true })
  writeFileSync(join(dir, 'guia.pdf'), crearGuia(t))
  writeFileSync(join(dir, 'ejercicios.pdf'), crearEjercicios(t))
}

// ---------- Migración ----------
const videos = temas.flatMap((t) =>
  t.videos.map(([id, titulo, descripcion, canal]) => [
    txt(titulo), txt(descripcion), txt(`https://www.youtube.com/watch?v=${id}`), t.id, txt(id), txt(canal),
  ]),
)
const pdfs = temas.flatMap((t) => [
  [txt(`Guía de ${t.modulo}`), txt('Resumen con los conceptos clave del módulo.'), txt(`/materiales/${t.slug}/guia.pdf`), t.id],
  [txt(`Ejercicios: ${t.modulo}`), txt('Preguntas propuestas con pauta de respuestas.'), txt(`/materiales/${t.slug}/ejercicios.pdf`), t.id],
])
const ejercicios = temas.flatMap((t) =>
  mezclarAlternativas(t).map((p) => [txt(p.enunciado), t.id, ...p.alternativas.map(txt), txt(p.letra), txt(p.explicacion)]),
)
const comun = temas.find((t) => t.idEspecialidad === null)
const enlaces = temas.filter((t) => t.idEspecialidad !== null).map((t) => [t.idEspecialidad, txt(t.modulo), t.id])

const sql = `-- ============================================================
-- Aula Click - Material de estudio de los módulos técnico-profesionales
-- Generado con: node scripts/generar-material-tp.mjs (no editar a mano)
-- ${temas.length} módulos con material: ${MATERIAL_TP.filter((g) => g.especialidad).map((g) => g.especialidad).join(', ')}
-- y el módulo común "${MODULO_COMUN[0]}" (que aplica a las 35 especialidades).
-- Cada módulo es un tema con 2 videos, 2 PDFs y ${PREGUNTAS} preguntas.
-- Los temas cuelgan de una asignatura propia (id ${ID_ASIGNATURA_TP}) que no se asigna a ningún curso,
-- así no aparece entre las asignaturas de formación general.
-- Requiere 0012. Se puede ejecutar más de una vez: no duplica filas.
-- ============================================================

BEGIN;

ALTER TABLE materias_tp
  ADD COLUMN IF NOT EXISTS id_tema bigint REFERENCES temas(id) ON DELETE SET NULL;

INSERT INTO asignaturas (id, nombre, descripcion) VALUES
  (${ID_ASIGNATURA_TP}, 'Técnico-Profesional', 'Módulos de las especialidades técnico-profesionales.')
ON CONFLICT (id) DO NOTHING;

-- ---------- Ramas: una por especialidad (id = ${ID_RAMA_COMUN} + id de la especialidad) ----------
INSERT INTO ramas (id, nombre, id_asignatura) VALUES
${filas(ramas.map(([id, nombre]) => [id, txt(nombre), ID_ASIGNATURA_TP]))}
ON CONFLICT (id) DO NOTHING;

-- ---------- Temas: uno por módulo ----------
INSERT INTO temas (id, nombre, id_rama) VALUES
${filas(temas.map((t) => [t.id, txt(t.modulo), t.rama]))}
ON CONFLICT (id) DO NOTHING;

-- ---------- Videos (verificados en YouTube) ----------
INSERT INTO videos (titulo, descripcion, url, id_tema, id_youtube, canal)
SELECT v.titulo, v.descripcion, v.url, v.id_tema, v.id_youtube, v.canal
FROM (VALUES
${filas(videos)}
) AS v(titulo, descripcion, url, id_tema, id_youtube, canal)
WHERE NOT EXISTS (SELECT 1 FROM videos x WHERE x.id_tema = v.id_tema);

-- ---------- PDFs (guía y ejercicios por módulo) ----------
INSERT INTO pdfs (titulo, descripcion, url, id_tema)
SELECT p.titulo, p.descripcion, p.url, p.id_tema
FROM (VALUES
${filas(pdfs)}
) AS p(titulo, descripcion, url, id_tema)
WHERE NOT EXISTS (SELECT 1 FROM pdfs x WHERE x.id_tema = p.id_tema);

-- ---------- Ejercitación ----------
INSERT INTO ejercicios (enunciado, id_tema, alt_a, alt_b, alt_c, alt_d, respuesta_correcta, retroalimentacion)
SELECT e.enunciado, e.id_tema, e.alt_a, e.alt_b, e.alt_c, e.alt_d, e.respuesta_correcta, e.retroalimentacion
FROM (VALUES
${filas(ejercicios)}
) AS e(enunciado, id_tema, alt_a, alt_b, alt_c, alt_d, respuesta_correcta, retroalimentacion)
WHERE NOT EXISTS (SELECT 1 FROM ejercicios x WHERE x.id_tema = e.id_tema);

-- ---------- Enlace de cada módulo con su tema ----------
UPDATE materias_tp m
SET id_tema = v.id_tema
FROM (VALUES
${filas(enlaces)}
) AS v(id_especialidad, nombre, id_tema)
WHERE m.id_especialidad = v.id_especialidad AND m.nombre = v.nombre;

-- El módulo común es el mismo en las 35 especialidades.
UPDATE materias_tp SET id_tema = ${comun.id} WHERE nombre = ${txt(MODULO_COMUN[0])};

SELECT setval(pg_get_serial_sequence('ramas', 'id'), (SELECT max(id) FROM ramas));
SELECT setval(pg_get_serial_sequence('temas', 'id'), (SELECT max(id) FROM temas));

COMMIT;
`

writeFileSync(resolve('supabase/migrations/0015_material_tp.sql'), sql)
console.log(`0015_material_tp.sql: ${temas.length} temas, ${videos.length} videos, ${pdfs.length} PDFs, ${ejercicios.length} preguntas.`)

// Genera supabase/migrations/0009_catalogo_tp.sql a partir de scripts/tp/catalogo.mjs.
// Uso: node scripts/generar-migracion-tp.mjs
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { SECTORES } from './tp/catalogo.mjs'
import { mezclarAlternativas } from './pdf/mezclar.mjs'

const txt = (s) => (s == null ? 'NULL' : `'${String(s).replace(/'/g, "''")}'`)
const filas = (lista) => lista.map((f) => `  (${f.join(', ')})`).join(',\n')

const especialidades = SECTORES.flatMap((s) => s.especialidades.map((e) => ({ ...e, sector: s.id })))

const sectores = SECTORES.map((s) => [s.id, txt(s.nombre), txt(s.descripcion)])
const filasEsp = especialidades.map((e) => [e.id, e.sector, txt(e.nombre), txt(e.descripcion), txt(e.campo)])
const menciones = especialidades.flatMap((e) => e.menciones.map((m) => [e.id, txt(m)]))
const materias = especialidades.flatMap((e) => e.materias.map(([nombre, desc], i) => [e.id, txt(nombre), txt(desc), i + 1]))
const preguntas = especialidades.flatMap((e) =>
  mezclarAlternativas({
    slug: `tp-${e.id}`,
    ejercicios: e.preguntas.map(([enunciado, alternativas, explicacion]) => [enunciado, alternativas, 'A', explicacion]),
  }).map((p) => [e.id, txt(p.enunciado), ...p.alternativas.map(txt), txt(p.letra), txt(p.explicacion)])
)

if (especialidades.length !== 35 || SECTORES.length !== 15) {
  throw new Error(`Se esperaban 15 sectores y 35 especialidades; hay ${SECTORES.length} y ${especialidades.length}.`)
}

const sql = `-- ============================================================
-- Aula Click - Catálogo Técnico-Profesional (EMTP)
-- Generado con: node scripts/generar-migracion-tp.mjs (no editar a mano)
-- ${sectores.length} sectores, ${filasEsp.length} especialidades, ${menciones.length} menciones,
-- ${materias.length} materias y ${preguntas.length} preguntas.
-- Se puede ejecutar más de una vez: no duplica filas.
-- ============================================================

BEGIN;

INSERT INTO sectores_tp (id, nombre, descripcion) VALUES
${filas(sectores)}
ON CONFLICT (id) DO UPDATE SET nombre = EXCLUDED.nombre, descripcion = EXCLUDED.descripcion;

INSERT INTO especialidades_tp (id, id_sector, nombre, descripcion, campo_laboral) VALUES
${filas(filasEsp)}
ON CONFLICT (id) DO UPDATE SET id_sector = EXCLUDED.id_sector, nombre = EXCLUDED.nombre,
  descripcion = EXCLUDED.descripcion, campo_laboral = EXCLUDED.campo_laboral;

INSERT INTO menciones_tp (id_especialidad, nombre) VALUES
${filas(menciones)}
ON CONFLICT (id_especialidad, nombre) DO NOTHING;

INSERT INTO materias_tp (id_especialidad, nombre, descripcion, orden) VALUES
${filas(materias)}
ON CONFLICT (id_especialidad, nombre) DO UPDATE SET descripcion = EXCLUDED.descripcion, orden = EXCLUDED.orden;

INSERT INTO preguntas_tp (id_especialidad, enunciado, alt_a, alt_b, alt_c, alt_d, respuesta_correcta, retroalimentacion)
SELECT p.id_especialidad, p.enunciado, p.alt_a, p.alt_b, p.alt_c, p.alt_d, p.respuesta_correcta, p.retroalimentacion
FROM (VALUES
${filas(preguntas)}
) AS p(id_especialidad, enunciado, alt_a, alt_b, alt_c, alt_d, respuesta_correcta, retroalimentacion)
WHERE NOT EXISTS (SELECT 1 FROM preguntas_tp x WHERE x.id_especialidad = p.id_especialidad);

COMMIT;
`

writeFileSync(resolve('supabase/migrations/0009_catalogo_tp.sql'), sql)
console.log(
  `Migración generada: ${sectores.length} sectores, ${filasEsp.length} especialidades, ${menciones.length} menciones, ${materias.length} materias, ${preguntas.length} preguntas.`
)

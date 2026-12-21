// Genera supabase/migrations/0012_modulos_tp.sql a partir de scripts/tp/modulos.mjs:
// los módulos oficiales de cada especialidad técnico-profesional, con horas, curso y mención.
// Uso: node scripts/generar-migracion-modulos-tp.mjs
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { SECTORES } from './tp/catalogo.mjs'
import { MODULOS_TP, MODULO_COMUN } from './tp/modulos.mjs'

const txt = (s) => (s == null ? 'NULL' : `'${String(s).replace(/'/g, "''")}'`)
const normalizar = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const catalogo = SECTORES.flatMap((s) => s.especialidades)
const filas = []
for (const esp of MODULOS_TP) {
  const destino = catalogo.find((c) => normalizar(c.nombre) === normalizar(esp.especialidad))
  if (!destino) throw new Error(`Especialidad sin catálogo: ${esp.especialidad}`)
  const modulos = [...esp.modulos, MODULO_COMUN]
  modulos.forEach(([nombre, horas, curso, mencion, objetivo], i) => {
    if (mencion && !destino.menciones.includes(mencion)) throw new Error(`Mención desconocida: ${mencion}`)
    filas.push(
      `  (${destino.id}, ${txt(nombre)}, ${txt(objetivo)}, ${i + 1}, ${horas}, ${txt(curso)}, ${txt(mencion)}, ${nombre === MODULO_COMUN[0]})`,
    )
  })
}
if (MODULOS_TP.length !== 35) throw new Error(`Se esperaban 35 especialidades; hay ${MODULOS_TP.length}.`)

const sql = `-- ============================================================
-- Aula Click - Módulos oficiales de las especialidades técnico-profesionales
-- Generado con: node scripts/generar-migracion-modulos-tp.mjs (no editar a mano)
-- ${filas.length} módulos de las 35 especialidades (incluye "Emprendimiento y empleabilidad" en cada una).
-- Fuente: Programas de Estudio FD Técnico-Profesional, Mineduc (curriculumnacional.cl).
-- Reemplaza las 5 materias de referencia de 0009. Requiere 0008 y 0009.
-- Se puede ejecutar más de una vez: no duplica filas.
-- ============================================================

BEGIN;

ALTER TABLE materias_tp
  ADD COLUMN IF NOT EXISTS horas int,
  ADD COLUMN IF NOT EXISTS curso text,
  ADD COLUMN IF NOT EXISTS id_mencion bigint REFERENCES menciones_tp(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS comun boolean NOT NULL DEFAULT false;

-- Módulos que el estudiante eligió estudiar (ids de materias_tp).
ALTER TABLE perfil_estudiante
  ADD COLUMN IF NOT EXISTS modulos_tp bigint[] NOT NULL DEFAULT '{}';

-- Las materias de referencia anteriores no tienen horas: se reemplazan por los módulos oficiales.
DELETE FROM materias_tp WHERE horas IS NULL;

INSERT INTO materias_tp (id_especialidad, nombre, descripcion, orden, horas, curso, id_mencion, comun)
SELECT v.id_especialidad, v.nombre, v.descripcion, v.orden, v.horas, v.curso, m.id, v.comun
FROM (VALUES
${filas.join(',\n')}
) AS v(id_especialidad, nombre, descripcion, orden, horas, curso, mencion, comun)
LEFT JOIN menciones_tp m ON m.id_especialidad = v.id_especialidad AND m.nombre = v.mencion
ON CONFLICT (id_especialidad, nombre) DO UPDATE SET
  descripcion = EXCLUDED.descripcion,
  orden = EXCLUDED.orden,
  horas = EXCLUDED.horas,
  curso = EXCLUDED.curso,
  id_mencion = EXCLUDED.id_mencion,
  comun = EXCLUDED.comun;

COMMIT;
`

writeFileSync(resolve('supabase/migrations/0012_modulos_tp.sql'), sql)
console.log(`0012_modulos_tp.sql: ${filas.length} módulos.`)

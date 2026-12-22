-- ============================================================
-- Aula Click - Puntaje PAES de los ensayos y ranking top 100
-- Cada ensayo PAES guarda qué prueba fue (m1, m2, lectora, ciencias, historia),
-- si se armó con contenidos elegidos y su puntaje estimado en escala PAES (100 a 1000).
-- El ranking lo calcula la base: corrige de nuevo cada respuesta contra el banco de
-- preguntas, así no cuenta un puntaje enviado a mano. Requiere 0008 y 0011.
-- Se puede ejecutar más de una vez.
-- ============================================================

BEGIN;

ALTER TABLE ensayos
  ADD COLUMN IF NOT EXISTS prueba text,
  ADD COLUMN IF NOT EXISTS personalizado boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS puntaje_paes int;

ALTER TABLE ensayos DROP CONSTRAINT IF EXISTS ensayos_prueba_check;
ALTER TABLE ensayos ADD CONSTRAINT ensayos_prueba_check
  CHECK (prueba IS NULL OR prueba IN ('m1', 'm2', 'lectora', 'ciencias', 'historia'));

ALTER TABLE ensayos DROP CONSTRAINT IF EXISTS ensayos_puntaje_paes_check;
ALTER TABLE ensayos ADD CONSTRAINT ensayos_puntaje_paes_check
  CHECK (puntaje_paes IS NULL OR puntaje_paes BETWEEN 100 AND 1000);

CREATE INDEX IF NOT EXISTS idx_ensayos_prueba ON ensayos(prueba) WHERE prueba IS NOT NULL;

-- Top 100 de una prueba: el mejor ensayo de cada estudiante.
-- Solo cuentan ensayos con todos los contenidos, de al menos 20 preguntas distintas.
-- El puntaje es 100 + 900 × (buenas / total), con las buenas recalculadas desde el banco.
-- Además de los 100 primeros devuelve la fila del propio estudiante, aunque esté más abajo.
-- Muestra solo el primer nombre y la inicial del apellido.
CREATE OR REPLACE FUNCTION public.ranking_paes(p_prueba text)
RETURNS TABLE (
  posicion bigint,
  nombre text,
  puntaje int,
  correctas int,
  total int,
  fecha timestamptz,
  es_yo boolean
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  WITH verificados AS (
    SELECT
      e.id,
      e.id_usuario,
      e.fecha,
      e.total_preguntas AS total,
      count(*) FILTER (
        WHERE r.respuesta_dada IS NOT NULL
          AND r.respuesta_dada = coalesce(ej.respuesta_correcta, pl.respuesta_correcta)
      )::int AS buenas
    FROM ensayos e
    JOIN ensayo_respuestas r ON r.id_ensayo = e.id
    LEFT JOIN ejercicios ej ON r.origen = 'ejercicio' AND ej.id = r.id_pregunta
    LEFT JOIN preguntas_lectura pl ON r.origen = 'lectura' AND pl.id = r.id_pregunta
    WHERE e.prueba = p_prueba
      AND NOT e.personalizado
      AND e.total_preguntas >= 20
    GROUP BY e.id
    HAVING count(*) = e.total_preguntas
       AND count(DISTINCT r.id_pregunta) = e.total_preguntas
  ),
  mejores AS (
    SELECT DISTINCT ON (v.id_usuario)
      v.*,
      round(100 + 900.0 * v.buenas / v.total)::int AS puntaje
    FROM verificados v
    ORDER BY v.id_usuario, round(100 + 900.0 * v.buenas / v.total) DESC, v.fecha ASC
  ),
  ordenados AS (
    SELECT rank() OVER (ORDER BY m.puntaje DESC) AS posicion, m.*
    FROM mejores m
  )
  SELECT
    o.posicion,
    split_part(trim(p.nombre), ' ', 1)
      || coalesce(' ' || upper(left(nullif(split_part(trim(p.nombre), ' ', 2), ''), 1)) || '.', ''),
    o.puntaje,
    o.buenas,
    o.total,
    o.fecha,
    public.es_usuario_autenticado(o.id_usuario)
  FROM ordenados o
  JOIN perfil_estudiante p ON p.id_usuario = o.id_usuario
  WHERE o.posicion <= 100 OR public.es_usuario_autenticado(o.id_usuario)
  ORDER BY o.posicion, o.fecha;
$$;

REVOKE ALL ON FUNCTION public.ranking_paes(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ranking_paes(text) TO authenticated;

COMMIT;

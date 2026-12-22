-- ============================================================
-- Aula Click - Separa "3° y 4° Medio" en dos cursos: 3° Medio y 4° Medio
-- El curso 1 pasa a ser 3° Medio (los perfiles que ya existen quedan ahí
-- y cada estudiante puede cambiarse desde "Mi perfil"). Se crea 4° Medio con
-- las mismas asignaturas. Los módulos técnico-profesionales ya indican su curso.
-- Se puede ejecutar más de una vez.
-- ============================================================

BEGIN;

UPDATE cursos SET nombre = '3° Medio' WHERE id = 1;

INSERT INTO cursos (id, nombre) VALUES (2, '4° Medio')
ON CONFLICT (id) DO UPDATE SET nombre = EXCLUDED.nombre;

SELECT setval(pg_get_serial_sequence('cursos', 'id'), (SELECT max(id) FROM cursos));

-- 4° Medio tiene las mismas asignaturas que 3° Medio.
INSERT INTO asignatura_curso (id_asignatura, id_curso)
SELECT ac.id_asignatura, 2
FROM asignatura_curso ac
WHERE ac.id_curso = 1
  AND NOT EXISTS (
    SELECT 1 FROM asignatura_curso x WHERE x.id_asignatura = ac.id_asignatura AND x.id_curso = 2
  );

COMMIT;

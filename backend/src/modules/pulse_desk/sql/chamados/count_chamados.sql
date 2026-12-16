SELECT
  COUNT(c.id)::int AS total
FROM chamados c
WHERE ($1::text IS NULL OR c.status = $1)
  AND ($2::text IS NULL OR c.prioridade = $2)
  AND ($3::uuid IS NULL OR c.fila_id = $3)
  AND (
    $4::text IS NULL
    OR c.titulo ILIKE '%' || $4 || '%'
    OR c.protocolo ILIKE '%' || $4 || '%'
    OR c.solicitante_nome ILIKE '%' || $4 || '%'
  );

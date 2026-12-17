SELECT COUNT(*)::int AS total
FROM chamados c
WHERE c.tenant_id = $1
  AND ($2::text IS NULL OR c.status = $2)
  AND ($3::text IS NULL OR c.prioridade = $3)
  AND ($4::uuid IS NULL OR c.fila_id = $4)
  AND (
    $5::text IS NULL
    OR c.protocolo ILIKE '%' || $5 || '%'
    OR c.titulo ILIKE '%' || $5 || '%'
    OR c.solicitante_nome ILIKE '%' || $5 || '%'
  );

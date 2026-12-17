SELECT
  c.id,
  c.tenant_id,
  c.protocolo,
  c.titulo,
  c.descricao,
  c.fila_id,
  f.nome AS fila_nome,
  f.slug AS fila_slug,
  c.prioridade,
  c.status,
  c.solicitante_nome,
  c.solicitante_email,
  c.responsavel_id,
  c.responsavel_nome,
  c.sla_due_at,
  c.sla_notified_at,
  c.resolved_at,
  c.closed_at,
  c.created_at,
  c.updated_at
FROM chamados c
INNER JOIN filas f ON f.id = c.fila_id AND f.tenant_id = c.tenant_id
WHERE c.tenant_id = $1
  AND ($2::text IS NULL OR c.status = $2)
  AND ($3::text IS NULL OR c.prioridade = $3)
  AND ($4::uuid IS NULL OR c.fila_id = $4)
  AND (
    $5::text IS NULL
    OR c.protocolo ILIKE '%' || $5 || '%'
    OR c.titulo ILIKE '%' || $5 || '%'
    OR c.solicitante_nome ILIKE '%' || $5 || '%'
  )
ORDER BY c.created_at DESC
LIMIT $6 OFFSET $7;

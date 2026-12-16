SELECT
  c.id,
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
INNER JOIN filas f ON f.id = c.fila_id
WHERE ($1::text IS NULL OR c.status = $1)
  AND ($2::text IS NULL OR c.prioridade = $2)
  AND ($3::uuid IS NULL OR c.fila_id = $3)
  AND (
    $4::text IS NULL
    OR c.titulo ILIKE '%' || $4 || '%'
    OR c.protocolo ILIKE '%' || $4 || '%'
    OR c.solicitante_nome ILIKE '%' || $4 || '%'
  )
ORDER BY
  CASE c.status
    WHEN 'aberto' THEN 1
    WHEN 'em_andamento' THEN 2
    WHEN 'aguardando_cliente' THEN 3
    WHEN 'resolvido' THEN 4
    ELSE 5
  END ASC,
  c.sla_due_at ASC
LIMIT $5 OFFSET $6;

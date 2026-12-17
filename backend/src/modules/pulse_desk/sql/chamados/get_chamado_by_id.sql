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
WHERE c.id = $1
  AND c.tenant_id = $2
LIMIT 1;

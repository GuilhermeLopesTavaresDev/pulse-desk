SELECT
  c.id,
  c.tenant_id,
  c.protocolo,
  c.titulo,
  c.fila_id,
  f.nome AS fila_nome,
  c.prioridade,
  c.status,
  c.responsavel_id,
  c.responsavel_nome,
  c.sla_due_at,
  c.sla_notified_at,
  c.created_at
FROM chamados c
INNER JOIN filas f ON f.id = c.fila_id AND f.tenant_id = c.tenant_id
WHERE c.tenant_id = $1
  AND c.status NOT IN ('resolvido', 'fechado')
  AND ($2::uuid IS NULL OR c.fila_id = $2)
ORDER BY c.sla_due_at ASC
LIMIT $3;

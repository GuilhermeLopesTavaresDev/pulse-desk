SELECT
  c.id,
  c.protocolo,
  c.titulo,
  c.prioridade,
  c.status,
  c.sla_due_at,
  c.created_at,
  f.nome AS fila_nome
FROM chamados c
INNER JOIN filas f ON f.id = c.fila_id AND f.tenant_id = c.tenant_id
WHERE c.tenant_id = $1
  AND c.responsavel_id = $2
  AND c.status NOT IN ('resolvido', 'fechado')
ORDER BY c.sla_due_at ASC
LIMIT 10;

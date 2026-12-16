SELECT
  c.id,
  c.protocolo,
  c.titulo,
  c.fila_id,
  f.nome AS fila_nome,
  c.prioridade,
  c.status,
  c.solicitante_nome,
  c.responsavel_nome,
  c.sla_due_at,
  c.sla_notified_at,
  c.created_at
FROM chamados c
INNER JOIN filas f ON f.id = c.fila_id
WHERE c.status IN ('aberto', 'em_andamento', 'aguardando_cliente')
  AND ($1::uuid IS NULL OR c.fila_id = $1)
  AND (
    c.sla_due_at <= NOW() + INTERVAL '45 minutes'
    OR EXTRACT(EPOCH FROM (c.sla_due_at - NOW()))
       <= EXTRACT(EPOCH FROM (c.sla_due_at - c.created_at)) * 0.25
  )
ORDER BY c.sla_due_at ASC
LIMIT $2;

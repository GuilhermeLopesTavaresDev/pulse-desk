UPDATE chamados
SET
  responsavel_id = $3,
  responsavel_nome = $4,
  updated_at = NOW()
WHERE id = $1
  AND tenant_id = $2
RETURNING
  id,
  tenant_id,
  protocolo,
  titulo,
  descricao,
  fila_id,
  prioridade,
  status,
  solicitante_nome,
  solicitante_email,
  responsavel_id,
  responsavel_nome,
  sla_due_at,
  sla_notified_at,
  resolved_at,
  closed_at,
  created_at,
  updated_at;

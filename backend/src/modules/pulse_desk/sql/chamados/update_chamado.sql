UPDATE chamados
SET
  titulo = COALESCE($3, titulo),
  descricao = COALESCE($4, descricao),
  fila_id = COALESCE($5, fila_id),
  prioridade = COALESCE($6, prioridade),
  solicitante_nome = COALESCE($7, solicitante_nome),
  solicitante_email = COALESCE($8, solicitante_email),
  sla_due_at = COALESCE($9, sla_due_at),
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

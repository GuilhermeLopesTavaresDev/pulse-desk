UPDATE chamados
SET
  status = $2,
  resolved_at = CASE
    WHEN $2 = 'resolvido' AND resolved_at IS NULL THEN NOW()
    ELSE resolved_at
  END,
  closed_at = CASE
    WHEN $2 = 'fechado' AND closed_at IS NULL THEN NOW()
    ELSE closed_at
  END,
  updated_at = NOW()
WHERE id = $1
RETURNING
  id,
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

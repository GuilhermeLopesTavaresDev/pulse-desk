UPDATE chamados
SET
  status = $3,
  resolved_at = CASE
    WHEN $3 = 'resolvido' AND resolved_at IS NULL THEN NOW()
    WHEN $3 IN ('aberto', 'em_andamento', 'aguardando_cliente') THEN NULL
    ELSE resolved_at
  END,
  closed_at = CASE
    WHEN $3 = 'fechado' AND closed_at IS NULL THEN NOW()
    WHEN $3 <> 'fechado' THEN NULL
    ELSE closed_at
  END,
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

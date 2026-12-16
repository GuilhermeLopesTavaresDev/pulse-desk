UPDATE chamados
SET
  sla_notified_at = NOW(),
  updated_at = NOW()
WHERE id = $1
RETURNING
  id,
  protocolo,
  sla_notified_at;

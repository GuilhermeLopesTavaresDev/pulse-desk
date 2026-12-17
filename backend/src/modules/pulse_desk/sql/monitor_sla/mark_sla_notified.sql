UPDATE chamados
SET sla_notified_at = NOW(),
    updated_at = NOW()
WHERE id = $1
  AND tenant_id = $2
RETURNING id, sla_notified_at;

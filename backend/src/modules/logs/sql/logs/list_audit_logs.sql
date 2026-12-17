SELECT
  id,
  tenant_id,
  actor_id,
  actor_name,
  entity,
  entity_id,
  action,
  metadata,
  created_at
FROM audit_logs
WHERE tenant_id = $1
  AND ($2::text IS NULL OR entity = $2)
  AND ($3::text IS NULL OR action = $3)
ORDER BY created_at DESC
LIMIT $4;

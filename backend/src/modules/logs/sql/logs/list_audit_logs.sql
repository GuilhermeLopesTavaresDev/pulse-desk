SELECT
  id,
  actor_id,
  actor_name,
  entity,
  entity_id,
  action,
  metadata,
  created_at
FROM audit_logs
WHERE ($1::text IS NULL OR entity = $1)
  AND ($2::text IS NULL OR action = $2)
ORDER BY created_at DESC
LIMIT $3;

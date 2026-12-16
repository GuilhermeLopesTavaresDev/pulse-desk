INSERT INTO audit_logs (
  actor_id,
  actor_name,
  entity,
  entity_id,
  action,
  metadata
)
VALUES ($1, $2, $3, $4, $5, $6::jsonb)
RETURNING
  id,
  actor_id,
  actor_name,
  entity,
  entity_id,
  action,
  metadata,
  created_at;

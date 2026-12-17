INSERT INTO audit_logs (
  tenant_id,
  actor_id,
  actor_name,
  entity,
  entity_id,
  action,
  metadata
)
VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb)
RETURNING id, tenant_id, actor_id, actor_name, entity, entity_id, action, metadata, created_at;

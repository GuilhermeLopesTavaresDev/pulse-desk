INSERT INTO user_table_preferences (tenant_id, user_id, table_key, columns_config)
VALUES ($1, $2, $3, $4::jsonb)
ON CONFLICT (user_id, table_key)
DO UPDATE SET
  columns_config = EXCLUDED.columns_config,
  updated_at = NOW()
RETURNING id, tenant_id, user_id, table_key, columns_config, updated_at;

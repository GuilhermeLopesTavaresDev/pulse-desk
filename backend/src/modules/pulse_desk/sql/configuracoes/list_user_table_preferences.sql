SELECT
  id,
  tenant_id,
  user_id,
  table_key,
  columns_config,
  updated_at
FROM user_table_preferences
WHERE user_id = $1
  AND tenant_id = $2
ORDER BY table_key ASC;

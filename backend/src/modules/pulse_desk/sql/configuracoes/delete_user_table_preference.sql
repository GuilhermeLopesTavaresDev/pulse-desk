DELETE FROM user_table_preferences
WHERE user_id = $1
  AND tenant_id = $2
  AND table_key = $3
RETURNING id;

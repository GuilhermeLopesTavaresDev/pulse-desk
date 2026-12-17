SELECT
  id,
  name,
  cargo
FROM users
WHERE tenant_id = $1
  AND active = TRUE
ORDER BY name ASC;

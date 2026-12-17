SELECT id, password_hash
FROM users
WHERE id = $1
  AND tenant_id = $2
  AND active = TRUE
LIMIT 1;

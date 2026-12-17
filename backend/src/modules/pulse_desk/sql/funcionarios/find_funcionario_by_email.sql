SELECT id, email
FROM users
WHERE tenant_id = $1
  AND LOWER(email) = LOWER($2)
LIMIT 1;

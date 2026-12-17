SELECT COUNT(*)::int AS total
FROM users
WHERE perfil_id = $1
  AND tenant_id = $2;

SELECT COUNT(*)::int AS total
FROM users u
INNER JOIN perfis p ON p.id = u.perfil_id AND p.tenant_id = u.tenant_id
WHERE u.tenant_id = $1
  AND u.active = TRUE
  AND p.is_system_admin = TRUE;

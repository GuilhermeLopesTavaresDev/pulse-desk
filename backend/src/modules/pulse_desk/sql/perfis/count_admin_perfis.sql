SELECT COUNT(*)::int AS total
FROM perfis
WHERE tenant_id = $1
  AND is_system_admin = TRUE;

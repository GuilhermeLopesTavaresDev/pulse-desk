SELECT
  u.id,
  u.tenant_id,
  u.perfil_id,
  p.nome AS perfil_nome,
  p.is_system_admin,
  u.name,
  u.email,
  u.cargo,
  u.active,
  u.created_at,
  u.updated_at
FROM users u
INNER JOIN perfis p ON p.id = u.perfil_id AND p.tenant_id = u.tenant_id
WHERE u.id = $1
  AND u.tenant_id = $2
LIMIT 1;

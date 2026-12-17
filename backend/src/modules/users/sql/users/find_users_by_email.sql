SELECT
  u.id,
  u.tenant_id,
  u.perfil_id,
  u.name,
  u.email,
  u.cargo,
  u.password_hash,
  u.active,
  u.created_at,
  u.updated_at,
  p.nome AS perfil_nome,
  p.is_system_admin,
  t.nome AS tenant_nome,
  t.slug AS tenant_slug,
  t.ativa AS tenant_ativa
FROM users u
INNER JOIN perfis p ON p.id = u.perfil_id AND p.tenant_id = u.tenant_id
INNER JOIN tenants t ON t.id = u.tenant_id
WHERE LOWER(u.email) = LOWER($1)
  AND u.active = TRUE
  AND t.ativa = TRUE
  AND ($2::text IS NULL OR t.slug = $2)
ORDER BY t.nome ASC;

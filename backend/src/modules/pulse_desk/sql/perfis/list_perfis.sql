SELECT
  p.id,
  p.tenant_id,
  p.nome,
  p.descricao,
  p.is_system_admin,
  p.created_at,
  p.updated_at,
  COUNT(u.id)::int AS total_usuarios
FROM perfis p
LEFT JOIN users u ON u.perfil_id = p.id AND u.tenant_id = p.tenant_id
WHERE p.tenant_id = $1
GROUP BY p.id, p.tenant_id, p.nome, p.descricao, p.is_system_admin, p.created_at, p.updated_at
ORDER BY p.is_system_admin DESC, p.nome ASC;

SELECT
  id,
  tenant_id,
  nome,
  descricao,
  is_system_admin,
  created_at,
  updated_at
FROM perfis
WHERE id = $1
  AND tenant_id = $2
LIMIT 1;

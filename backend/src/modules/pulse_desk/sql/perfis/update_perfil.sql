UPDATE perfis
SET
  nome = COALESCE($3, nome),
  descricao = COALESCE($4, descricao),
  updated_at = NOW()
WHERE id = $1
  AND tenant_id = $2
RETURNING id, tenant_id, nome, descricao, is_system_admin, created_at, updated_at;

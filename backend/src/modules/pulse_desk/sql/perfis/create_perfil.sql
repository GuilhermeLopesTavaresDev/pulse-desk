INSERT INTO perfis (tenant_id, nome, descricao, is_system_admin)
VALUES ($1, $2, $3, $4)
RETURNING id, tenant_id, nome, descricao, is_system_admin, created_at, updated_at;

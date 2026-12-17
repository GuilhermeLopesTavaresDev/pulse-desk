SELECT id, nome, slug, ativa, created_at, updated_at
FROM tenants
WHERE slug = $1
LIMIT 1;

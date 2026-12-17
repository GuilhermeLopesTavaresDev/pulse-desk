SELECT id, nome, slug
FROM tenants
WHERE ativa = TRUE
ORDER BY created_at ASC;

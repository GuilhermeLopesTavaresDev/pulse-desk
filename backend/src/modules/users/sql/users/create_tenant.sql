INSERT INTO tenants (nome, slug, ativa)
VALUES ($1, $2, TRUE)
RETURNING id, nome, slug, ativa, created_at, updated_at;

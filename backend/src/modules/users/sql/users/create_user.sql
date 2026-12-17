INSERT INTO users (tenant_id, perfil_id, name, email, cargo, password_hash, active)
VALUES ($1, $2, $3, LOWER($4), $5, $6, TRUE)
RETURNING id, tenant_id, perfil_id, name, email, cargo, active, created_at, updated_at;

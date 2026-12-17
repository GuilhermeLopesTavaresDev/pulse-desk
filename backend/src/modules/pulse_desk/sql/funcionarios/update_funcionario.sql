UPDATE users
SET
  name = COALESCE($3, name),
  email = COALESCE(LOWER($4), email),
  cargo = COALESCE($5, cargo),
  perfil_id = COALESCE($6, perfil_id),
  active = COALESCE($7, active),
  password_hash = COALESCE($8, password_hash),
  updated_at = NOW()
WHERE id = $1
  AND tenant_id = $2
RETURNING id, tenant_id, perfil_id, name, email, cargo, active, created_at, updated_at;

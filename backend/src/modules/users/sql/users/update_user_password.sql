UPDATE users
SET password_hash = $3,
    updated_at = NOW()
WHERE id = $1
  AND tenant_id = $2
RETURNING id, updated_at;

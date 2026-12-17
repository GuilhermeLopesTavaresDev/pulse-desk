DELETE FROM perfis
WHERE id = $1
  AND tenant_id = $2
RETURNING id;

DELETE FROM chamados
WHERE id = $1
  AND tenant_id = $2
RETURNING id;

SELECT COUNT(*)::int AS total
FROM chamados
WHERE fila_id = $1
  AND tenant_id = $2;

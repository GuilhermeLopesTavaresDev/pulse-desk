SELECT
  f.id AS fila_id,
  f.nome AS fila_nome,
  COUNT(c.id)::int AS total,
  COUNT(c.id) FILTER (WHERE c.status NOT IN ('resolvido', 'fechado'))::int AS abertos,
  COUNT(c.id) FILTER (
    WHERE c.status NOT IN ('resolvido', 'fechado')
      AND c.sla_due_at <= NOW()
  )::int AS estourados
FROM filas f
LEFT JOIN chamados c
  ON c.fila_id = f.id
  AND c.tenant_id = f.tenant_id
  AND ($2::timestamptz IS NULL OR c.created_at >= $2)
WHERE f.tenant_id = $1
GROUP BY f.id, f.nome
ORDER BY total DESC, f.nome ASC;

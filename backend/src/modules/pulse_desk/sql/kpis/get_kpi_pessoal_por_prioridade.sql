SELECT
  prioridade,
  COUNT(*)::int AS total,
  COUNT(*) FILTER (WHERE status NOT IN ('resolvido', 'fechado'))::int AS abertos
FROM chamados
WHERE tenant_id = $1
  AND responsavel_id = $2
  AND ($3::timestamptz IS NULL OR created_at >= $3)
GROUP BY prioridade
ORDER BY CASE prioridade
  WHEN 'critica' THEN 1
  WHEN 'alta' THEN 2
  WHEN 'media' THEN 3
  ELSE 4
END ASC;

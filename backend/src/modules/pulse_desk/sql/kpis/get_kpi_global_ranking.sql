SELECT
  u.id,
  u.name,
  u.cargo,
  COUNT(c.id)::int AS total_atribuidos,
  COUNT(c.id) FILTER (
    WHERE c.status IN ('resolvido', 'fechado')
  )::int AS resolvidos,
  COUNT(c.id) FILTER (
    WHERE c.status IN ('resolvido', 'fechado')
      AND COALESCE(c.resolved_at, c.closed_at, c.updated_at) <= c.sla_due_at
  )::int AS resolvidos_no_prazo,
  COALESCE(
    ROUND(
      AVG(
        EXTRACT(EPOCH FROM (COALESCE(c.resolved_at, c.closed_at, c.updated_at) - c.created_at)) / 60.0
      ) FILTER (WHERE c.status IN ('resolvido', 'fechado'))
    )::int,
    0
  ) AS tempo_medio_min
FROM users u
LEFT JOIN chamados c
  ON c.responsavel_id = u.id
  AND c.tenant_id = u.tenant_id
  AND ($2::timestamptz IS NULL OR c.created_at >= $2)
WHERE u.tenant_id = $1
  AND u.active = TRUE
GROUP BY u.id, u.name, u.cargo
ORDER BY resolvidos DESC, total_atribuidos DESC, u.name ASC
LIMIT 15;

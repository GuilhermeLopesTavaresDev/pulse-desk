SELECT
  COUNT(*)::int AS total_chamados,
  COUNT(*) FILTER (
    WHERE status NOT IN ('resolvido', 'fechado')
  )::int AS abertos,
  COUNT(*) FILTER (
    WHERE status IN ('resolvido', 'fechado')
  )::int AS resolvidos,
  COUNT(*) FILTER (
    WHERE status IN ('resolvido', 'fechado')
      AND COALESCE(resolved_at, closed_at, updated_at) <= sla_due_at
  )::int AS resolvidos_no_prazo,
  COUNT(*) FILTER (
    WHERE status NOT IN ('resolvido', 'fechado')
      AND sla_due_at > NOW()
      AND (
        sla_due_at <= NOW() + INTERVAL '30 minutes'
        OR EXTRACT(EPOCH FROM (sla_due_at - NOW()))
           <= 0.25 * GREATEST(EXTRACT(EPOCH FROM (sla_due_at - created_at)), 60)
      )
  )::int AS em_risco,
  COUNT(*) FILTER (
    WHERE status NOT IN ('resolvido', 'fechado')
      AND sla_due_at <= NOW()
  )::int AS estourados,
  COALESCE(
    ROUND(
      AVG(
        EXTRACT(EPOCH FROM (COALESCE(resolved_at, closed_at, updated_at) - created_at)) / 60.0
      ) FILTER (WHERE status IN ('resolvido', 'fechado'))
    )::int,
    0
  ) AS tempo_medio_global_min
FROM chamados
WHERE tenant_id = $1
  AND ($2::timestamptz IS NULL OR created_at >= $2);

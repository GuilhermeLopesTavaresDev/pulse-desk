SELECT
  COUNT(*) FILTER (
    WHERE status NOT IN ('resolvido', 'fechado')
  )::int AS total_abertos,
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
  COUNT(*) FILTER (
    WHERE status IN ('resolvido', 'fechado')
  )::int AS resolvidos,
  COUNT(*) FILTER (
    WHERE status IN ('resolvido', 'fechado')
      AND COALESCE(resolved_at, closed_at, updated_at) <= sla_due_at
  )::int AS resolvidos_no_prazo
FROM chamados
WHERE tenant_id = $1;

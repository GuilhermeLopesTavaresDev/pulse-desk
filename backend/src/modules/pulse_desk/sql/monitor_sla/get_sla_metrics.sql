SELECT
  COUNT(id) FILTER (WHERE status IN ('aberto', 'em_andamento', 'aguardando_cliente'))::int AS total_abertos,
  COUNT(id) FILTER (
    WHERE status IN ('aberto', 'em_andamento', 'aguardando_cliente')
      AND sla_due_at <= NOW()
  )::int AS estourados,
  COUNT(id) FILTER (
    WHERE status IN ('aberto', 'em_andamento', 'aguardando_cliente')
      AND sla_due_at > NOW()
      AND (
        sla_due_at <= NOW() + INTERVAL '30 minutes'
        OR EXTRACT(EPOCH FROM (sla_due_at - NOW()))
           <= EXTRACT(EPOCH FROM (sla_due_at - created_at)) * 0.25
      )
  )::int AS em_risco,
  COUNT(id) FILTER (WHERE status IN ('resolvido', 'fechado'))::int AS resolvidos,
  COUNT(id) FILTER (
    WHERE status IN ('resolvido', 'fechado')
      AND COALESCE(resolved_at, closed_at, updated_at) <= sla_due_at
  )::int AS resolvidos_no_prazo
FROM chamados;

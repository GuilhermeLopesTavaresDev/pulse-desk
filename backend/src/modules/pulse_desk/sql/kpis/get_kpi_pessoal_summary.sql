SELECT
  COUNT(*) FILTER (
    WHERE status NOT IN ('resolvido', 'fechado')
  )::int AS meus_abertos,
  COUNT(*) FILTER (
    WHERE status IN ('resolvido', 'fechado')
  )::int AS meus_resolvidos,
  COUNT(*) FILTER (
    WHERE status IN ('resolvido', 'fechado')
      AND COALESCE(resolved_at, closed_at, updated_at) <= sla_due_at
  )::int AS meus_no_prazo,
  COALESCE(
    ROUND(
      AVG(
        EXTRACT(EPOCH FROM (COALESCE(resolved_at, closed_at, updated_at) - created_at)) / 60.0
      ) FILTER (WHERE status IN ('resolvido', 'fechado'))
    )::int,
    0
  ) AS meu_tempo_medio_min
FROM chamados
WHERE tenant_id = $1
  AND responsavel_id = $2
  AND ($3::timestamptz IS NULL OR created_at >= $3);

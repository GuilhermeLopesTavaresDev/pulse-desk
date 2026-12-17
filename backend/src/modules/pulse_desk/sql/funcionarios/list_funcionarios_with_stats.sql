SELECT
  u.id,
  u.tenant_id,
  u.perfil_id,
  p.nome AS perfil_nome,
  p.is_system_admin,
  u.name,
  u.email,
  u.cargo,
  u.active,
  u.created_at,
  u.updated_at,
  COUNT(c.id)::int AS total_atribuidos,
  COUNT(c.id) FILTER (
    WHERE c.status NOT IN ('resolvido', 'fechado')
  )::int AS em_aberto,
  COUNT(c.id) FILTER (
    WHERE c.status IN ('resolvido', 'fechado')
  )::int AS resolvidos,
  COUNT(c.id) FILTER (
    WHERE c.status IN ('resolvido', 'fechado')
      AND COALESCE(c.resolved_at, c.closed_at, c.updated_at) <= c.sla_due_at
  )::int AS resolvidos_no_prazo,
  COUNT(c.id) FILTER (
    WHERE c.status NOT IN ('resolvido', 'fechado')
      AND c.sla_due_at < NOW()
  )::int AS estourados_ativos,
  COALESCE(
    ROUND(
      AVG(
        EXTRACT(EPOCH FROM (COALESCE(c.resolved_at, c.closed_at, c.updated_at) - c.created_at)) / 60.0
      ) FILTER (WHERE c.status IN ('resolvido', 'fechado'))
    )::int,
    0
  ) AS tempo_medio_resolucao_min
FROM users u
INNER JOIN perfis p ON p.id = u.perfil_id AND p.tenant_id = u.tenant_id
LEFT JOIN chamados c ON c.responsavel_id = u.id AND c.tenant_id = u.tenant_id
WHERE u.tenant_id = $1
GROUP BY
  u.id,
  u.tenant_id,
  u.perfil_id,
  p.nome,
  p.is_system_admin,
  u.name,
  u.email,
  u.cargo,
  u.active,
  u.created_at,
  u.updated_at
ORDER BY u.active DESC, u.name ASC;

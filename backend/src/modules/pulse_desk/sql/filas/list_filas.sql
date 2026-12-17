SELECT
  f.id,
  f.tenant_id,
  f.nome,
  f.slug,
  f.descricao,
  f.sla_critica_min,
  f.sla_alta_min,
  f.sla_media_min,
  f.sla_baixa_min,
  f.ativa,
  f.created_at,
  f.updated_at,
  COUNT(c.id) FILTER (
    WHERE c.status NOT IN ('resolvido', 'fechado')
  )::int AS chamados_ativos
FROM filas f
LEFT JOIN chamados c ON c.fila_id = f.id AND c.tenant_id = f.tenant_id
WHERE f.tenant_id = $1
GROUP BY
  f.id,
  f.tenant_id,
  f.nome,
  f.slug,
  f.descricao,
  f.sla_critica_min,
  f.sla_alta_min,
  f.sla_media_min,
  f.sla_baixa_min,
  f.ativa,
  f.created_at,
  f.updated_at
ORDER BY f.ativa DESC, f.nome ASC;

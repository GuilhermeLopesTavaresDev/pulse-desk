SELECT
  f.id,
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
  COUNT(c.id) FILTER (WHERE c.status IN ('aberto', 'em_andamento', 'aguardando_cliente'))::int AS chamados_ativos
FROM filas f
LEFT JOIN chamados c ON c.fila_id = f.id
GROUP BY
  f.id,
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
ORDER BY f.nome ASC;

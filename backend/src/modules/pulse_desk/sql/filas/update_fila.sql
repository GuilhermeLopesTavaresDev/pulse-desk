UPDATE filas
SET
  nome = COALESCE($2, nome),
  descricao = COALESCE($3, descricao),
  sla_critica_min = COALESCE($4, sla_critica_min),
  sla_alta_min = COALESCE($5, sla_alta_min),
  sla_media_min = COALESCE($6, sla_media_min),
  sla_baixa_min = COALESCE($7, sla_baixa_min),
  ativa = COALESCE($8, ativa),
  updated_at = NOW()
WHERE id = $1
RETURNING
  id,
  nome,
  slug,
  descricao,
  sla_critica_min,
  sla_alta_min,
  sla_media_min,
  sla_baixa_min,
  ativa,
  created_at,
  updated_at;

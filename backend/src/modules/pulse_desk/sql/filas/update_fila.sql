UPDATE filas
SET
  nome = COALESCE($3, nome),
  descricao = COALESCE($4, descricao),
  sla_critica_min = COALESCE($5, sla_critica_min),
  sla_alta_min = COALESCE($6, sla_alta_min),
  sla_media_min = COALESCE($7, sla_media_min),
  sla_baixa_min = COALESCE($8, sla_baixa_min),
  ativa = COALESCE($9, ativa),
  updated_at = NOW()
WHERE id = $1
  AND tenant_id = $2
RETURNING
  id,
  tenant_id,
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

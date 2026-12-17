INSERT INTO filas (
  tenant_id,
  nome,
  slug,
  descricao,
  sla_critica_min,
  sla_alta_min,
  sla_media_min,
  sla_baixa_min,
  ativa
)
VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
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

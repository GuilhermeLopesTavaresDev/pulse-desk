SELECT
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
  updated_at
FROM filas
WHERE id = $1
  AND tenant_id = $2
LIMIT 1;

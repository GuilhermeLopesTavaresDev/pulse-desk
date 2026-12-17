SELECT
  id,
  tenant_id,
  chamado_id,
  tipo,
  titulo,
  mensagem,
  canal,
  lida,
  created_at
FROM notifications
WHERE tenant_id = $1
  AND ($2::boolean = FALSE OR lida = FALSE)
ORDER BY created_at DESC
LIMIT $3;

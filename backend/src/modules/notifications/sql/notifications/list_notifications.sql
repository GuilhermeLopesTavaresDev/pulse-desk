SELECT
  id,
  chamado_id,
  tipo,
  titulo,
  mensagem,
  canal,
  lida,
  created_at
FROM notifications
WHERE ($1::boolean IS FALSE OR lida = FALSE)
ORDER BY created_at DESC
LIMIT $2;

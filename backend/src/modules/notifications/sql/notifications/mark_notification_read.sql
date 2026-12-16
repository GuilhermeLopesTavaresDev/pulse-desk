UPDATE notifications
SET lida = TRUE
WHERE id = $1
RETURNING
  id,
  chamado_id,
  tipo,
  titulo,
  mensagem,
  canal,
  lida,
  created_at;

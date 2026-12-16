INSERT INTO notifications (
  chamado_id,
  tipo,
  titulo,
  mensagem,
  canal
)
VALUES ($1, $2, $3, $4, $5)
RETURNING
  id,
  chamado_id,
  tipo,
  titulo,
  mensagem,
  canal,
  lida,
  created_at;

INSERT INTO notifications (
  tenant_id,
  chamado_id,
  tipo,
  titulo,
  mensagem,
  canal
)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id, tenant_id, chamado_id, tipo, titulo, mensagem, canal, lida, created_at;

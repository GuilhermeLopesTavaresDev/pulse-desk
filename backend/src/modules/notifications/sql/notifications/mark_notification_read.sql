UPDATE notifications
SET lida = TRUE
WHERE id = $1
  AND tenant_id = $2
RETURNING id, tenant_id, chamado_id, tipo, titulo, mensagem, canal, lida, created_at;

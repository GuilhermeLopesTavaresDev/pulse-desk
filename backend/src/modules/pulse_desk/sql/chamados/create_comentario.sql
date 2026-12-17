INSERT INTO chamado_comentarios (
  tenant_id,
  chamado_id,
  autor_id,
  autor_nome,
  conteudo,
  interno
)
VALUES ($1, $2, $3, $4, $5, $6)
RETURNING id, tenant_id, chamado_id, autor_id, autor_nome, conteudo, interno, created_at;

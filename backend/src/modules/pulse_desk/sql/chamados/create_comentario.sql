INSERT INTO chamado_comentarios (
  chamado_id,
  autor_id,
  autor_nome,
  conteudo,
  interno
)
VALUES ($1, $2, $3, $4, $5)
RETURNING
  id,
  chamado_id,
  autor_id,
  autor_nome,
  conteudo,
  interno,
  created_at;

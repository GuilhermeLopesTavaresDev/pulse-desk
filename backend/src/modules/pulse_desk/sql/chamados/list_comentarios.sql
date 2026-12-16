SELECT
  id,
  chamado_id,
  autor_id,
  autor_nome,
  conteudo,
  interno,
  created_at
FROM chamado_comentarios
WHERE chamado_id = $1
ORDER BY created_at ASC;

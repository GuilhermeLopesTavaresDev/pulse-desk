SELECT
  tela,
  can_view,
  can_create,
  can_edit,
  can_delete
FROM perfil_permissoes
WHERE perfil_id = $1
  AND tenant_id = $2;

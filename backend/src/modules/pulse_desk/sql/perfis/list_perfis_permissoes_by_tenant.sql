SELECT
  perfil_id,
  tela,
  can_view,
  can_create,
  can_edit,
  can_delete
FROM perfil_permissoes
WHERE tenant_id = $1;

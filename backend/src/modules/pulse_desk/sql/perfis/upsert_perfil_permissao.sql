INSERT INTO perfil_permissoes (
  tenant_id,
  perfil_id,
  tela,
  can_view,
  can_create,
  can_edit,
  can_delete
)
VALUES ($1, $2, $3, $4, $5, $6, $7)
ON CONFLICT (perfil_id, tela)
DO UPDATE SET
  can_view = EXCLUDED.can_view,
  can_create = EXCLUDED.can_create,
  can_edit = EXCLUDED.can_edit,
  can_delete = EXCLUDED.can_delete
RETURNING id, tenant_id, perfil_id, tela, can_view, can_create, can_edit, can_delete;

import { PoolClient } from 'pg';
import { query } from '../../../config/database';
import {
  ALL_SCREENS,
  PermissionMap,
  PermissionRow,
  ScreenKey,
} from '../../users/types/rbac.types';
import { loadSql } from '../utils/sql-loader.util';

export interface PerfilRecord {
  id: string;
  tenant_id: string;
  nome: string;
  descricao: string;
  is_system_admin: boolean;
  created_at: string;
  updated_at: string;
  total_usuarios?: number;
}

export interface TenantPermissionRow extends PermissionRow {
  perfil_id: string;
}

export const perfisRepository = {
  async list(tenantId: string): Promise<PerfilRecord[]> {
    const sql = loadSql('pulse_desk/sql/perfis/list_perfis.sql');
    const result = await query<PerfilRecord>(sql, [tenantId]);
    return result.rows;
  },

  async listPermissoesByTenant(tenantId: string): Promise<TenantPermissionRow[]> {
    const sql = loadSql('pulse_desk/sql/perfis/list_perfis_permissoes_by_tenant.sql');
    const result = await query<TenantPermissionRow>(sql, [tenantId]);
    return result.rows;
  },

  async findById(
    id: string,
    tenantId: string,
    client?: PoolClient,
  ): Promise<PerfilRecord | null> {
    const sql = loadSql('pulse_desk/sql/perfis/get_perfil_by_id.sql');
    const result = await query<PerfilRecord>(sql, [id, tenantId], client);
    return result.rows[0] ?? null;
  },

  async create(
    params: {
      tenantId: string;
      nome: string;
      descricao: string;
      isSystemAdmin?: boolean;
    },
    client?: PoolClient,
  ): Promise<PerfilRecord> {
    const sql = loadSql('pulse_desk/sql/perfis/create_perfil.sql');
    const result = await query<PerfilRecord>(
      sql,
      [
        params.tenantId,
        params.nome,
        params.descricao,
        params.isSystemAdmin ?? false,
      ],
      client,
    );
    return result.rows[0];
  },

  async savePermissions(
    tenantId: string,
    perfilId: string,
    permissions: PermissionMap,
    client?: PoolClient,
  ): Promise<void> {
    const sql = loadSql('pulse_desk/sql/perfis/upsert_perfil_permissao.sql');
    for (const tela of ALL_SCREENS) {
      const perm = permissions[tela];
      await query(
        sql,
        [
          tenantId,
          perfilId,
          tela as ScreenKey,
          perm.view,
          perm.create,
          perm.edit,
          perm.delete,
        ],
        client,
      );
    }
  },

  async update(
    id: string,
    tenantId: string,
    params: { nome?: string; descricao?: string },
    client?: PoolClient,
  ): Promise<PerfilRecord | null> {
    const sql = loadSql('pulse_desk/sql/perfis/update_perfil.sql');
    const result = await query<PerfilRecord>(
      sql,
      [id, tenantId, params.nome ?? null, params.descricao ?? null],
      client,
    );
    return result.rows[0] ?? null;
  },

  async remove(
    id: string,
    tenantId: string,
    client?: PoolClient,
  ): Promise<boolean> {
    const sql = loadSql('pulse_desk/sql/perfis/delete_perfil.sql');
    const result = await query(sql, [id, tenantId], client);
    return (result.rowCount ?? 0) > 0;
  },

  async countUsers(
    perfilId: string,
    tenantId: string,
    client?: PoolClient,
  ): Promise<number> {
    const sql = loadSql('pulse_desk/sql/perfis/count_users_by_perfil.sql');
    const result = await query<{ total: number }>(sql, [perfilId, tenantId], client);
    return result.rows[0]?.total ?? 0;
  },

  async countAdminPerfis(tenantId: string, client?: PoolClient): Promise<number> {
    const sql = loadSql('pulse_desk/sql/perfis/count_admin_perfis.sql');
    const result = await query<{ total: number }>(sql, [tenantId], client);
    return result.rows[0]?.total ?? 0;
  },
};

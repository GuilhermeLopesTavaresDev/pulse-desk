import { PoolClient } from 'pg';
import { query } from '../../../config/database';
import { loadSql } from '../../pulse_desk/utils/sql-loader.util';
import { PermissionRow } from '../types/rbac.types';

export interface TenantRecord {
  id: string;
  nome: string;
  slug: string;
  ativa: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserRecord {
  id: string;
  tenant_id: string;
  perfil_id: string;
  name: string;
  email: string;
  cargo: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuthContextRecord extends UserRecord {
  perfil_nome: string;
  is_system_admin: boolean;
  tenant_nome: string;
  tenant_slug: string;
  tenant_ativa: boolean;
}

export interface LoginCandidateRecord extends AuthContextRecord {
  password_hash: string;
}

export const usersRepository = {
  async createTenant(
    params: { nome: string; slug: string },
    client?: PoolClient,
  ): Promise<TenantRecord> {
    const sql = loadSql('users/sql/users/create_tenant.sql');
    const result = await query<TenantRecord>(sql, [params.nome, params.slug], client);
    return result.rows[0];
  },

  async findTenantBySlug(
    slug: string,
    client?: PoolClient,
  ): Promise<TenantRecord | null> {
    const sql = loadSql('users/sql/users/get_tenant_by_slug.sql');
    const result = await query<TenantRecord>(sql, [slug], client);
    return result.rows[0] ?? null;
  },

  async createUser(
    params: {
      tenantId: string;
      perfilId: string;
      name: string;
      email: string;
      cargo: string;
      passwordHash: string;
    },
    client?: PoolClient,
  ): Promise<UserRecord> {
    const sql = loadSql('users/sql/users/create_user.sql');
    const result = await query<UserRecord>(
      sql,
      [
        params.tenantId,
        params.perfilId,
        params.name,
        params.email,
        params.cargo,
        params.passwordHash,
      ],
      client,
    );
    return result.rows[0];
  },

  async getAuthContext(
    userId: string,
    tenantId: string,
    client?: PoolClient,
  ): Promise<AuthContextRecord | null> {
    const sql = loadSql('users/sql/users/get_auth_context.sql');
    const result = await query<AuthContextRecord>(sql, [userId, tenantId], client);
    return result.rows[0] ?? null;
  },

  async listPerfilPermissions(
    perfilId: string,
    tenantId: string,
    client?: PoolClient,
  ): Promise<PermissionRow[]> {
    const sql = loadSql('users/sql/users/list_perfil_permissions.sql');
    const result = await query<PermissionRow>(sql, [perfilId, tenantId], client);
    return result.rows;
  },

  async findLoginCandidates(
    email: string,
    tenantSlug?: string,
  ): Promise<LoginCandidateRecord[]> {
    const sql = loadSql('users/sql/users/find_users_by_email.sql');
    const result = await query<LoginCandidateRecord>(sql, [email, tenantSlug ?? null]);
    return result.rows;
  },

  async getPasswordHash(
    userId: string,
    tenantId: string,
  ): Promise<{ id: string; password_hash: string } | null> {
    const sql = loadSql('users/sql/users/get_user_password_hash.sql');
    const result = await query<{ id: string; password_hash: string }>(sql, [
      userId,
      tenantId,
    ]);
    return result.rows[0] ?? null;
  },

  async updatePassword(
    userId: string,
    tenantId: string,
    passwordHash: string,
  ): Promise<boolean> {
    const sql = loadSql('users/sql/users/update_user_password.sql');
    const result = await query(sql, [userId, tenantId, passwordHash]);
    return (result.rowCount ?? 0) > 0;
  },
};

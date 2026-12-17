import { PoolClient } from 'pg';
import { query } from '../../../config/database';
import { TableColumnConfig, TableKey } from '../schemas/configuracoes.schema';
import { loadSql } from '../utils/sql-loader.util';

export interface TableConfigPayload {
  columns: TableColumnConfig[];
  density?: 'comfortable' | 'compact';
}

export interface TenantSettingsRecord {
  tenant_id: string;
  brand_name: string;
  accent_color: string;
  theme_mode: 'dark' | 'light';
  density: 'comfortable' | 'compact';
  default_table_configs: Partial<Record<TableKey, TableConfigPayload>>;
  updated_at: string;
}

export interface UserTablePreferenceRecord {
  id: string;
  tenant_id: string;
  user_id: string;
  table_key: TableKey;
  columns_config: TableConfigPayload;
  updated_at: string;
}

export const configuracoesRepository = {
  async getTenantSettings(
    tenantId: string,
    client?: PoolClient,
  ): Promise<TenantSettingsRecord | null> {
    const sql = loadSql('pulse_desk/sql/configuracoes/get_tenant_settings.sql');
    const result = await query<TenantSettingsRecord>(sql, [tenantId], client);
    return result.rows[0] ?? null;
  },

  async createTenantSettings(
    params: {
      tenantId: string;
      brandName: string;
      accentColor?: string;
      themeMode?: 'dark' | 'light';
      density?: 'comfortable' | 'compact';
      defaultTableConfigs?: Record<string, unknown>;
    },
    client?: PoolClient,
  ): Promise<TenantSettingsRecord> {
    const sql = loadSql('pulse_desk/sql/configuracoes/create_tenant_settings.sql');
    const result = await query<TenantSettingsRecord>(
      sql,
      [
        params.tenantId,
        params.brandName,
        params.accentColor ?? '#3B82F6',
        params.themeMode ?? 'dark',
        params.density ?? 'comfortable',
        JSON.stringify(params.defaultTableConfigs ?? {}),
      ],
      client,
    );
    return result.rows[0];
  },

  async updateTenantTheme(
    tenantId: string,
    params: {
      brandName?: string;
      accentColor?: string;
      themeMode?: 'dark' | 'light';
      density?: 'comfortable' | 'compact';
    },
  ): Promise<TenantSettingsRecord | null> {
    const sql = loadSql('pulse_desk/sql/configuracoes/update_tenant_theme.sql');
    const result = await query<TenantSettingsRecord>(sql, [
      tenantId,
      params.brandName ?? null,
      params.accentColor ?? null,
      params.themeMode ?? null,
      params.density ?? null,
    ]);
    return result.rows[0] ?? null;
  },

  async updateTenantTableConfig(
    tenantId: string,
    tableKey: TableKey,
    config: TableConfigPayload,
  ): Promise<TenantSettingsRecord | null> {
    const sql = loadSql('pulse_desk/sql/configuracoes/update_tenant_table_configs.sql');
    const result = await query<TenantSettingsRecord>(sql, [
      tenantId,
      tableKey,
      JSON.stringify(config),
    ]);
    return result.rows[0] ?? null;
  },

  async listUserTablePreferences(
    userId: string,
    tenantId: string,
    client?: PoolClient,
  ): Promise<UserTablePreferenceRecord[]> {
    const sql = loadSql('pulse_desk/sql/configuracoes/list_user_table_preferences.sql');
    const result = await query<UserTablePreferenceRecord>(
      sql,
      [userId, tenantId],
      client,
    );
    return result.rows;
  },

  async upsertUserTablePreference(
    tenantId: string,
    userId: string,
    tableKey: TableKey,
    config: TableConfigPayload,
  ): Promise<UserTablePreferenceRecord> {
    const sql = loadSql('pulse_desk/sql/configuracoes/upsert_user_table_preference.sql');
    const result = await query<UserTablePreferenceRecord>(sql, [
      tenantId,
      userId,
      tableKey,
      JSON.stringify(config),
    ]);
    return result.rows[0];
  },

  async deleteUserTablePreference(
    userId: string,
    tenantId: string,
    tableKey: TableKey,
  ): Promise<boolean> {
    const sql = loadSql('pulse_desk/sql/configuracoes/delete_user_table_preference.sql');
    const result = await query(sql, [userId, tenantId, tableKey]);
    return (result.rowCount ?? 0) > 0;
  },
};

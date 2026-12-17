import { AppError } from '../../../plugins/error-handler.plugin';
import { logsService } from '../../logs/services/logs.service';
import { AuthenticatedUser } from '../../users/types/rbac.types';
import {
  configuracoesRepository,
  TableConfigPayload,
  TenantSettingsRecord,
} from '../repositories/configuracoes.repository';
import {
  TableKey,
  UpdateTableConfigInput,
  UpdateThemeInput,
} from '../schemas/configuracoes.schema';

export type UserTablePreferencesMap = Partial<Record<TableKey, TableConfigPayload>>;

export function toTablePreferencesMap(
  rows: Array<{ table_key: TableKey; columns_config: TableConfigPayload }>,
): UserTablePreferencesMap {
  const result: UserTablePreferencesMap = {};
  for (const row of rows) {
    result[row.table_key] = row.columns_config;
  }
  return result;
}

export const configuracoesService = {
  async getConfiguracoes(
    tenantId: string,
    userId: string,
  ): Promise<{
    tenantSettings: TenantSettingsRecord;
    userTablePreferences: UserTablePreferencesMap;
  }> {
    const [settings, prefs] = await Promise.all([
      configuracoesRepository.getTenantSettings(tenantId),
      configuracoesRepository.listUserTablePreferences(userId, tenantId),
    ]);

    if (!settings) {
      throw new AppError('Configurações da organização não encontradas.', 404, 'SETTINGS_NOT_FOUND');
    }

    return {
      tenantSettings: settings,
      userTablePreferences: toTablePreferencesMap(prefs),
    };
  },

  async updateTema(
    tenantId: string,
    input: UpdateThemeInput,
    actor: { id: string; name: string },
  ): Promise<TenantSettingsRecord> {
    const updated = await configuracoesRepository.updateTenantTheme(tenantId, {
      brandName: input.brand_name,
      accentColor: input.accent_color,
      themeMode: input.theme_mode,
      density: input.density,
    });

    if (!updated) {
      throw new AppError('Configurações da organização não encontradas.', 404, 'SETTINGS_NOT_FOUND');
    }

    await logsService.recordEvent({
      tenantId,
      actorId: actor.id,
      actorName: actor.name,
      entity: 'tenant_settings',
      entityId: tenantId,
      action: 'theme_updated',
      metadata: { ...input },
    });

    return updated;
  },

  async updateTableConfig(
    tenantId: string,
    tableKey: TableKey,
    input: UpdateTableConfigInput,
    user: AuthenticatedUser,
  ): Promise<{
    scope: 'user' | 'tenant';
    tableKey: TableKey;
    config: TableConfigPayload;
  }> {
    const configPayload: TableConfigPayload = {
      columns: input.columns,
      ...(input.density ? { density: input.density } : {}),
    };

    if (input.scope === 'tenant') {
      const canEditSettings =
        user.isSystemAdmin || user.permissions.configuracoes?.edit === true;
      if (!canEditSettings) {
        throw new AppError(
          'Acesso negado: permissão "configuracoes:edit" necessária para alterar o padrão global.',
          403,
          'FORBIDDEN',
        );
      }

      const updated = await configuracoesRepository.updateTenantTableConfig(
        tenantId,
        tableKey,
        configPayload,
      );
      if (!updated) {
        throw new AppError('Configurações da organização não encontradas.', 404, 'SETTINGS_NOT_FOUND');
      }

      await logsService.recordEvent({
        tenantId,
        actorId: user.id,
        actorName: user.name,
        entity: 'tenant_settings',
        entityId: tenantId,
        action: 'table_default_updated',
        metadata: { tableKey },
      });

      return { scope: 'tenant', tableKey, config: configPayload };
    }

    await configuracoesRepository.upsertUserTablePreference(
      tenantId,
      user.id,
      tableKey,
      configPayload,
    );

    return { scope: 'user', tableKey, config: configPayload };
  },

  async resetUserTableConfig(
    tenantId: string,
    userId: string,
    tableKey: TableKey,
  ): Promise<{ reset: boolean; tableKey: TableKey }> {
    const deleted = await configuracoesRepository.deleteUserTablePreference(
      userId,
      tenantId,
      tableKey,
    );
    return { reset: deleted, tableKey };
  },
};

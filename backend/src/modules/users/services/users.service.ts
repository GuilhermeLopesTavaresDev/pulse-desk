import { withTransaction } from '../../../config/database';
import { AppError } from '../../../plugins/error-handler.plugin';
import { logsService } from '../../logs/services/logs.service';
import {
  configuracoesRepository,
  TenantSettingsRecord,
} from '../../pulse_desk/repositories/configuracoes.repository';
import { perfisRepository } from '../../pulse_desk/repositories/perfis.repository';
import {
  toTablePreferencesMap,
  UserTablePreferencesMap,
} from '../../pulse_desk/services/configuracoes.service';
import {
  AuthContextRecord,
  usersRepository,
} from '../repositories/users.repository';
import {
  ChangePasswordInput,
  LoginUserInput,
  RegisterTenantInput,
} from '../schemas/users.schema';
import {
  AuthenticatedUser,
  buildDefaultAgentPermissionMap,
  buildFullPermissionMap,
  rowsToPermissionMap,
  TenantInfo,
} from '../types/rbac.types';
import { signAuthToken } from '../utils/jwt.util';
import { hashPassword, verifyPassword } from '../utils/password.util';

export interface AuthSessionResponse {
  token: string;
  user: AuthenticatedUser;
  tenant: TenantInfo;
  settings: TenantSettingsRecord;
  tablePreferences: UserTablePreferencesMap;
}

export interface TenantSelectionResponse {
  requiresTenantSelection: true;
  tenants: Array<{ slug: string; nome: string }>;
}

function slugify(input: string): string {
  const base = input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'empresa';
}

function buildTenantInfo(ctx: AuthContextRecord): TenantInfo {
  return {
    id: ctx.tenant_id,
    nome: ctx.tenant_nome,
    slug: ctx.tenant_slug,
    ativa: ctx.tenant_ativa,
  };
}

export const usersService = {
  async registerTenant(input: RegisterTenantInput): Promise<AuthSessionResponse> {
    const slug = input.empresaSlug ?? slugify(input.empresaNome);
    const existingTenant = await usersRepository.findTenantBySlug(slug);
    if (existingTenant) {
      throw new AppError(
        'Já existe uma organização cadastrada com este slug.',
        409,
        'TENANT_SLUG_TAKEN',
      );
    }

    const passwordHash = await hashPassword(input.password);

    return withTransaction(async (client) => {
      const tenant = await usersRepository.createTenant(
        { nome: input.empresaNome, slug },
        client,
      );

      const settings = await configuracoesRepository.createTenantSettings(
        { tenantId: tenant.id, brandName: tenant.nome },
        client,
      );

      const adminPerfil = await perfisRepository.create(
        {
          tenantId: tenant.id,
          nome: 'Administrador',
          descricao: 'Acesso total à organização e gestão de perfis e configurações.',
          isSystemAdmin: true,
        },
        client,
      );
      const adminPerms = buildFullPermissionMap();
      await perfisRepository.savePermissions(tenant.id, adminPerfil.id, adminPerms, client);

      const agentPerfil = await perfisRepository.create(
        {
          tenantId: tenant.id,
          nome: 'Agente',
          descricao: 'Atendimento operacional de chamados, filas e acompanhamento de SLA.',
          isSystemAdmin: false,
        },
        client,
      );
      await perfisRepository.savePermissions(
        tenant.id,
        agentPerfil.id,
        buildDefaultAgentPermissionMap(),
        client,
      );

      const createdUser = await usersRepository.createUser(
        {
          tenantId: tenant.id,
          perfilId: adminPerfil.id,
          name: input.adminNome,
          email: input.email,
          cargo: input.cargo ?? 'Administrador',
          passwordHash,
        },
        client,
      );

      await logsService.recordEvent(
        {
          tenantId: tenant.id,
          actorId: createdUser.id,
          actorName: createdUser.name,
          entity: 'tenant',
          entityId: tenant.id,
          action: 'registered',
          metadata: { slug: tenant.slug, adminEmail: createdUser.email },
        },
        client,
      );

      const token = signAuthToken({
        sub: createdUser.id,
        tenantId: tenant.id,
        perfilId: adminPerfil.id,
        email: createdUser.email,
        name: createdUser.name,
      });

      const user: AuthenticatedUser = {
        id: createdUser.id,
        tenantId: tenant.id,
        perfilId: adminPerfil.id,
        perfilNome: adminPerfil.nome,
        isSystemAdmin: true,
        name: createdUser.name,
        email: createdUser.email,
        cargo: createdUser.cargo,
        active: createdUser.active,
        permissions: adminPerms,
      };

      return {
        token,
        user,
        tenant: {
          id: tenant.id,
          nome: tenant.nome,
          slug: tenant.slug,
          ativa: tenant.ativa,
        },
        settings,
        tablePreferences: {},
      };
    });
  },

  async login(
    input: LoginUserInput,
  ): Promise<AuthSessionResponse | TenantSelectionResponse> {
    const candidates = await usersRepository.findLoginCandidates(
      input.email,
      input.tenantSlug,
    );

    if (candidates.length === 0) {
      throw new AppError('Credenciais inválidas.', 401, 'INVALID_CREDENTIALS');
    }

    if (candidates.length > 1 && !input.tenantSlug) {
      return {
        requiresTenantSelection: true,
        tenants: candidates.map((item) => ({
          slug: item.tenant_slug,
          nome: item.tenant_nome,
        })),
      };
    }

    const candidate = candidates[0];
    const valid = await verifyPassword(input.password, candidate.password_hash);
    if (!valid) {
      throw new AppError('Credenciais inválidas.', 401, 'INVALID_CREDENTIALS');
    }

    const [permRows, settings, prefRows] = await Promise.all([
      candidate.is_system_admin
        ? Promise.resolve([])
        : usersRepository.listPerfilPermissions(
            candidate.perfil_id,
            candidate.tenant_id,
          ),
      configuracoesRepository.getTenantSettings(candidate.tenant_id),
      configuracoesRepository.listUserTablePreferences(
        candidate.id,
        candidate.tenant_id,
      ),
    ]);

    if (!settings) {
      throw new AppError(
        'Configurações da organização não encontradas.',
        500,
        'SETTINGS_NOT_FOUND',
      );
    }

    const permissions = rowsToPermissionMap(permRows, candidate.is_system_admin);
    const token = signAuthToken({
      sub: candidate.id,
      tenantId: candidate.tenant_id,
      perfilId: candidate.perfil_id,
      email: candidate.email,
      name: candidate.name,
    });

    return {
      token,
      user: {
        id: candidate.id,
        tenantId: candidate.tenant_id,
        perfilId: candidate.perfil_id,
        perfilNome: candidate.perfil_nome,
        isSystemAdmin: candidate.is_system_admin,
        name: candidate.name,
        email: candidate.email,
        cargo: candidate.cargo,
        active: candidate.active,
        permissions,
      },
      tenant: buildTenantInfo(candidate),
      settings,
      tablePreferences: toTablePreferencesMap(prefRows),
    };
  },

  async getSession(
    userId: string,
    tenantId: string,
    authenticatedUser: AuthenticatedUser,
  ): Promise<Omit<AuthSessionResponse, 'token'>> {
    const [context, settings, prefRows] = await Promise.all([
      usersRepository.getAuthContext(userId, tenantId),
      configuracoesRepository.getTenantSettings(tenantId),
      configuracoesRepository.listUserTablePreferences(userId, tenantId),
    ]);

    if (!context || !settings) {
      throw new AppError('Sessão não encontrada.', 404, 'SESSION_NOT_FOUND');
    }

    return {
      user: authenticatedUser,
      tenant: buildTenantInfo(context),
      settings,
      tablePreferences: toTablePreferencesMap(prefRows),
    };
  },

  async changePassword(
    userId: string,
    tenantId: string,
    actorName: string,
    input: ChangePasswordInput,
  ): Promise<void> {
    const record = await usersRepository.getPasswordHash(userId, tenantId);
    if (!record) {
      throw new AppError('Usuário não encontrado.', 404, 'USER_NOT_FOUND');
    }

    const valid = await verifyPassword(input.currentPassword, record.password_hash);
    if (!valid) {
      throw new AppError('Senha atual incorreta.', 401, 'INVALID_CURRENT_PASSWORD');
    }

    const nextHash = await hashPassword(input.newPassword);
    await usersRepository.updatePassword(userId, tenantId, nextHash);

    await logsService.recordEvent({
      tenantId,
      actorId: userId,
      actorName,
      entity: 'user',
      entityId: userId,
      action: 'password_changed',
    });
  },
};

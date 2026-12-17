import { withTransaction } from '../../../config/database';
import { AppError } from '../../../plugins/error-handler.plugin';
import { logsService } from '../../logs/services/logs.service';
import {
  ALL_SCREENS,
  buildEmptyPermissionMap,
  buildFullPermissionMap,
  PermissionMap,
  rowsToPermissionMap,
} from '../../users/types/rbac.types';
import { usersRepository } from '../../users/repositories/users.repository';
import { PerfilRecord, perfisRepository } from '../repositories/perfis.repository';
import {
  CreatePerfilInput,
  PartialPermissionMap,
  UpdatePerfilInput,
} from '../schemas/perfis.schema';

export interface PerfilWithPermissoes extends PerfilRecord {
  total_usuarios: number;
  permissoes: PermissionMap;
}

function normalizePermissions(
  input: PartialPermissionMap | undefined,
  base?: PermissionMap,
): PermissionMap {
  const result = base ? { ...base } : buildEmptyPermissionMap();
  if (!input) {
    return result;
  }
  for (const screen of ALL_SCREENS) {
    const incoming = input[screen];
    if (incoming) {
      result[screen] = {
        view: Boolean(incoming.view),
        create: Boolean(incoming.create),
        edit: Boolean(incoming.edit),
        delete: Boolean(incoming.delete),
      };
    }
  }
  return result;
}

export const perfisService = {
  async list(tenantId: string): Promise<PerfilWithPermissoes[]> {
    const [perfis, permRows] = await Promise.all([
      perfisRepository.list(tenantId),
      perfisRepository.listPermissoesByTenant(tenantId),
    ]);

    const grouped = new Map<string, typeof permRows>();
    for (const row of permRows) {
      const list = grouped.get(row.perfil_id) ?? [];
      list.push(row);
      grouped.set(row.perfil_id, list);
    }

    return perfis.map((perfil) => ({
      ...perfil,
      total_usuarios: perfil.total_usuarios ?? 0,
      permissoes: rowsToPermissionMap(
        grouped.get(perfil.id) ?? [],
        perfil.is_system_admin,
      ),
    }));
  },

  async create(
    tenantId: string,
    input: CreatePerfilInput,
    actor: { id: string; name: string },
  ): Promise<PerfilWithPermissoes> {
    const permissoes = normalizePermissions(input.permissoes);

    try {
      return await withTransaction(async (client) => {
        const created = await perfisRepository.create(
          {
            tenantId,
            nome: input.nome,
            descricao: input.descricao ?? '',
            isSystemAdmin: false,
          },
          client,
        );

        await perfisRepository.savePermissions(tenantId, created.id, permissoes, client);

        await logsService.recordEvent(
          {
            tenantId,
            actorId: actor.id,
            actorName: actor.name,
            entity: 'perfil',
            entityId: created.id,
            action: 'created',
            metadata: { nome: created.nome },
          },
          client,
        );

        return { ...created, total_usuarios: 0, permissoes };
      });
    } catch (error) {
      const pgCode = (error as { code?: string })?.code;
      if (pgCode === '23505') {
        throw new AppError('Já existe um perfil com este nome.', 409, 'PERFIL_DUPLICATE');
      }
      throw error;
    }
  },

  async update(
    id: string,
    tenantId: string,
    input: UpdatePerfilInput,
    actor: { id: string; name: string },
  ): Promise<PerfilWithPermissoes> {
    return withTransaction(async (client) => {
      const existing = await perfisRepository.findById(id, tenantId, client);
      if (!existing) {
        throw new AppError('Perfil não encontrado.', 404, 'PERFIL_NOT_FOUND');
      }

      const updated = await perfisRepository.update(
        id,
        tenantId,
        { nome: input.nome, descricao: input.descricao },
        client,
      );
      if (!updated) {
        throw new AppError('Perfil não encontrado.', 404, 'PERFIL_NOT_FOUND');
      }

      const currentRows = await usersRepository.listPerfilPermissions(id, tenantId, client);
      const currentMap = rowsToPermissionMap(currentRows, existing.is_system_admin);
      const nextMap = existing.is_system_admin
        ? buildFullPermissionMap()
        : normalizePermissions(input.permissoes, currentMap);

      if (input.permissoes && !existing.is_system_admin) {
        await perfisRepository.savePermissions(tenantId, id, nextMap, client);
      }

      const totalUsers = await perfisRepository.countUsers(id, tenantId, client);

      await logsService.recordEvent(
        {
          tenantId,
          actorId: actor.id,
          actorName: actor.name,
          entity: 'perfil',
          entityId: id,
          action: 'updated',
          metadata: { nome: updated.nome },
        },
        client,
      );

      return { ...updated, total_usuarios: totalUsers, permissoes: nextMap };
    });
  },

  async remove(
    id: string,
    tenantId: string,
    actor: { id: string; name: string },
  ): Promise<void> {
    await withTransaction(async (client) => {
      const existing = await perfisRepository.findById(id, tenantId, client);
      if (!existing) {
        throw new AppError('Perfil não encontrado.', 404, 'PERFIL_NOT_FOUND');
      }

      if (existing.is_system_admin) {
        const adminCount = await perfisRepository.countAdminPerfis(tenantId, client);
        if (adminCount <= 1) {
          throw new AppError(
            'Não é possível excluir o único perfil de administrador do sistema.',
            422,
            'CANNOT_DELETE_SYSTEM_ADMIN_PERFIL',
          );
        }
      }

      const linkedUsers = await perfisRepository.countUsers(id, tenantId, client);
      if (linkedUsers > 0) {
        throw new AppError(
          'Não é possível excluir um perfil vinculado a funcionários ativos ou inativos.',
          409,
          'PERFIL_IN_USE',
          { linkedUsers },
        );
      }

      await perfisRepository.remove(id, tenantId, client);

      await logsService.recordEvent(
        {
          tenantId,
          actorId: actor.id,
          actorName: actor.name,
          entity: 'perfil',
          entityId: id,
          action: 'deleted',
          metadata: { nome: existing.nome },
        },
        client,
      );
    });
  },
};

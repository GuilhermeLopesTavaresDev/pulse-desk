import { PoolClient } from 'pg';
import { withTransaction } from '../../../config/database';
import { AppError } from '../../../plugins/error-handler.plugin';
import { logsService } from '../../logs/services/logs.service';
import { hashPassword } from '../../users/utils/password.util';
import {
  FuncionarioOptionRecord,
  FuncionarioRecord,
  funcionariosRepository,
  FuncionarioWithStatsRow,
} from '../repositories/funcionarios.repository';
import { perfisRepository } from '../repositories/perfis.repository';
import {
  CreateFuncionarioInput,
  UpdateFuncionarioInput,
} from '../schemas/funcionarios.schema';

export interface FuncionarioWithStats extends FuncionarioWithStatsRow {
  taxa_sla_pct: number;
}

function computeSlaPct(resolvidos: number, noPrazo: number): number {
  if (resolvidos <= 0) {
    return 100;
  }
  return Math.round((noPrazo / resolvidos) * 1000) / 10;
}

async function ensureNotLastActiveAdmin(
  tenantId: string,
  client: PoolClient,
): Promise<void> {
  const activeAdmins = await funcionariosRepository.countActiveAdmins(tenantId, client);
  if (activeAdmins <= 1) {
    throw new AppError(
      'Operação bloqueada: a organização precisa manter ao menos um administrador ativo.',
      422,
      'LAST_ADMIN_LOCKOUT',
    );
  }
}

export const funcionariosService = {
  async list(tenantId: string): Promise<FuncionarioWithStats[]> {
    const rows = await funcionariosRepository.listWithStats(tenantId);
    return rows.map((row) => ({
      ...row,
      taxa_sla_pct: computeSlaPct(row.resolvidos, row.resolvidos_no_prazo),
    }));
  },

  async listOptions(tenantId: string): Promise<FuncionarioOptionRecord[]> {
    return funcionariosRepository.listOptions(tenantId);
  },

  async create(
    tenantId: string,
    input: CreateFuncionarioInput,
    actor: { id: string; name: string },
  ): Promise<FuncionarioRecord> {
    const passwordHash = await hashPassword(input.password);

    return withTransaction(async (client) => {
      const perfil = await perfisRepository.findById(input.perfil_id, tenantId, client);
      if (!perfil) {
        throw new AppError('Perfil informado não pertence à organização.', 404, 'PERFIL_NOT_FOUND');
      }

      const existing = await funcionariosRepository.findByEmail(tenantId, input.email, client);
      if (existing) {
        throw new AppError('Já existe um funcionário com este e-mail nesta organização.', 409, 'EMAIL_ALREADY_EXISTS');
      }

      const created = await funcionariosRepository.create(
        {
          tenantId,
          perfilId: perfil.id,
          name: input.name,
          email: input.email,
          cargo: input.cargo,
          passwordHash,
          active: input.active ?? true,
        },
        client,
      );

      await logsService.recordEvent(
        {
          tenantId,
          actorId: actor.id,
          actorName: actor.name,
          entity: 'funcionario',
          entityId: created.id,
          action: 'created',
          metadata: { email: created.email, cargo: created.cargo, perfil: perfil.nome },
        },
        client,
      );

      return { ...created, perfil_nome: perfil.nome, is_system_admin: perfil.is_system_admin };
    });
  },

  async update(
    id: string,
    tenantId: string,
    input: UpdateFuncionarioInput,
    actor: { id: string; name: string },
  ): Promise<FuncionarioRecord> {
    const passwordHash = input.password ? await hashPassword(input.password) : undefined;

    return withTransaction(async (client) => {
      const current = await funcionariosRepository.findById(id, tenantId, client);
      if (!current) {
        throw new AppError('Funcionário não encontrado.', 404, 'FUNCIONARIO_NOT_FOUND');
      }

      let nextIsAdmin = Boolean(current.is_system_admin);
      let nextPerfilNome = current.perfil_nome;

      if (input.perfil_id && input.perfil_id !== current.perfil_id) {
        const targetPerfil = await perfisRepository.findById(input.perfil_id, tenantId, client);
        if (!targetPerfil) {
          throw new AppError('Perfil informado não pertence à organização.', 404, 'PERFIL_NOT_FOUND');
        }
        nextIsAdmin = targetPerfil.is_system_admin;
        nextPerfilNome = targetPerfil.nome;
      }

      const willLoseAdmin =
        Boolean(current.is_system_admin) &&
        current.active &&
        (input.active === false || !nextIsAdmin);

      if (willLoseAdmin) {
        await ensureNotLastActiveAdmin(tenantId, client);
      }

      if (input.email && input.email.toLowerCase() !== current.email.toLowerCase()) {
        const duplicate = await funcionariosRepository.findByEmail(tenantId, input.email, client);
        if (duplicate && duplicate.id !== id) {
          throw new AppError('E-mail já utilizado por outro funcionário.', 409, 'EMAIL_ALREADY_EXISTS');
        }
      }

      const updated = await funcionariosRepository.update(
        id,
        tenantId,
        {
          name: input.name,
          email: input.email,
          cargo: input.cargo,
          perfilId: input.perfil_id,
          active: input.active,
          passwordHash,
        },
        client,
      );

      if (!updated) {
        throw new AppError('Funcionário não encontrado.', 404, 'FUNCIONARIO_NOT_FOUND');
      }

      await logsService.recordEvent(
        {
          tenantId,
          actorId: actor.id,
          actorName: actor.name,
          entity: 'funcionario',
          entityId: id,
          action: 'updated',
          metadata: { name: updated.name, cargo: updated.cargo, active: updated.active },
        },
        client,
      );

      return { ...updated, perfil_nome: nextPerfilNome, is_system_admin: nextIsAdmin };
    });
  },

  async remove(
    id: string,
    tenantId: string,
    actor: { id: string; name: string },
  ): Promise<void> {
    if (id === actor.id) {
      throw new AppError('Você não pode excluir a própria conta.', 422, 'CANNOT_DELETE_SELF');
    }

    await withTransaction(async (client) => {
      const current = await funcionariosRepository.findById(id, tenantId, client);
      if (!current) {
        throw new AppError('Funcionário não encontrado.', 404, 'FUNCIONARIO_NOT_FOUND');
      }

      if (current.is_system_admin && current.active) {
        await ensureNotLastActiveAdmin(tenantId, client);
      }

      await funcionariosRepository.remove(id, tenantId, client);

      await logsService.recordEvent(
        {
          tenantId,
          actorId: actor.id,
          actorName: actor.name,
          entity: 'funcionario',
          entityId: id,
          action: 'deleted',
          metadata: { email: current.email, name: current.name },
        },
        client,
      );
    });
  },
};

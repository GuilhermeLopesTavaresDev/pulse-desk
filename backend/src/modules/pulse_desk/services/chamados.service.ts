import { randomInt } from 'node:crypto';
import { withTransaction } from '../../../config/database';
import { notificationDispatcher } from '../../../notifications/dispatcher';
import { AppError } from '../../../plugins/error-handler.plugin';
import { logsService } from '../../logs/services/logs.service';
import {
  ChamadoRecord,
  chamadosRepository,
  ComentarioRecord,
} from '../repositories/chamados.repository';
import { filasRepository } from '../repositories/filas.repository';
import { funcionariosRepository } from '../repositories/funcionarios.repository';
import {
  AssignChamadoInput,
  CreateChamadoInput,
  CreateComentarioInput,
  ListChamadosQuery,
  UpdateChamadoInput,
  UpdateChamadoStatusInput,
} from '../schemas/chamados.schema';
import { buildChamadoCriadoMessage } from '../templates/chamado_criado.template';
import {
  canTransitionStatus,
  computeSlaDueDate,
  evaluateSla,
  getAllowedNextStatuses,
  getSlaMinutesForPriority,
  SlaRiskStatus,
} from '../utils/sla-calculator.util';

export interface ChamadoWithSla extends ChamadoRecord {
  sla_status: SlaRiskStatus;
  sla_remaining_minutes: number;
  allowed_next_statuses: string[];
}

function enrichChamado(chamado: ChamadoRecord): ChamadoWithSla {
  const sla = evaluateSla(chamado.created_at, chamado.sla_due_at, chamado.status);
  return {
    ...chamado,
    sla_status: sla.riskStatus,
    sla_remaining_minutes: sla.remainingMinutes,
    allowed_next_statuses: getAllowedNextStatuses(chamado.status),
  };
}

function generateProtocolo(): string {
  const year = new Date().getFullYear();
  const suffix = String(randomInt(1000, 9999));
  return `PD-${year}-${suffix}`;
}

export const chamadosService = {
  async listChamados(
    tenantId: string,
    queryParams: ListChamadosQuery,
  ): Promise<{
    data: ChamadoWithSla[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }> {
    const offset = (queryParams.page - 1) * queryParams.limit;
    const [rows, total] = await Promise.all([
      chamadosRepository.list({
        tenantId,
        status: queryParams.status,
        prioridade: queryParams.prioridade,
        filaId: queryParams.filaId,
        search: queryParams.search,
        limit: queryParams.limit,
        offset,
      }),
      chamadosRepository.count({
        tenantId,
        status: queryParams.status,
        prioridade: queryParams.prioridade,
        filaId: queryParams.filaId,
        search: queryParams.search,
      }),
    ]);

    return {
      data: rows.map(enrichChamado),
      pagination: {
        page: queryParams.page,
        limit: queryParams.limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / queryParams.limit)),
      },
    };
  },

  async getChamadoById(
    id: string,
    tenantId: string,
  ): Promise<{
    chamado: ChamadoWithSla;
    comentarios: ComentarioRecord[];
  }> {
    const chamado = await chamadosRepository.findById(id, tenantId);
    if (!chamado) {
      throw new AppError('Chamado não encontrado.', 404, 'CHAMADO_NOT_FOUND');
    }

    const comentarios = await chamadosRepository.listComentarios(id, tenantId);
    return { chamado: enrichChamado(chamado), comentarios };
  },

  async createChamado(
    tenantId: string,
    input: CreateChamadoInput,
    actor: { id: string; name: string },
  ): Promise<ChamadoWithSla> {
    return withTransaction(async (client) => {
      const fila = await filasRepository.findById(input.filaId, tenantId, client);
      if (!fila || !fila.ativa) {
        throw new AppError('Fila não encontrada ou inativa.', 404, 'FILA_NOT_FOUND');
      }

      let responsavelNome = input.responsavelNome ?? null;
      if (input.responsavelId) {
        const func = await funcionariosRepository.findById(
          input.responsavelId,
          tenantId,
          client,
        );
        if (!func) {
          throw new AppError('Responsável não encontrado na organização.', 404, 'FUNCIONARIO_NOT_FOUND');
        }
        responsavelNome = responsavelNome ?? func.name;
      }

      const slaMinutes = getSlaMinutesForPriority(fila, input.prioridade);
      const slaDueAt = computeSlaDueDate(new Date(), slaMinutes);
      const protocolo = generateProtocolo();

      const created = await chamadosRepository.create(
        {
          tenantId,
          protocolo,
          titulo: input.titulo,
          descricao: input.descricao,
          filaId: input.filaId,
          prioridade: input.prioridade,
          solicitanteNome: input.solicitanteNome,
          solicitanteEmail: input.solicitanteEmail,
          responsavelId: input.responsavelId ?? null,
          responsavelNome,
          slaDueAt,
        },
        client,
      );

      const notif = buildChamadoCriadoMessage({
        protocolo: created.protocolo,
        titulo: created.titulo,
        filaNome: fila.nome,
        prioridade: created.prioridade,
        solicitanteNome: created.solicitante_nome,
        slaDueAt,
      });

      await notificationDispatcher.dispatch(
        {
          tenantId,
          chamadoId: created.id,
          tipo: 'chamado_criado',
          titulo: notif.titulo,
          mensagem: notif.mensagem,
        },
        client,
      );

      await logsService.recordEvent(
        {
          tenantId,
          actorId: actor.id,
          actorName: actor.name,
          entity: 'chamado',
          entityId: created.id,
          action: 'created',
          metadata: {
            protocolo: created.protocolo,
            prioridade: created.prioridade,
            fila: fila.nome,
            slaMinutes,
          },
        },
        client,
      );

      return enrichChamado({
        ...created,
        fila_nome: fila.nome,
        fila_slug: fila.slug,
      });
    });
  },

  async updateChamado(
    id: string,
    tenantId: string,
    input: UpdateChamadoInput,
    actor: { id: string; name: string },
  ): Promise<ChamadoWithSla> {
    return withTransaction(async (client) => {
      const current = await chamadosRepository.findById(id, tenantId, client);
      if (!current) {
        throw new AppError('Chamado não encontrado.', 404, 'CHAMADO_NOT_FOUND');
      }

      const targetFilaId = input.filaId ?? current.fila_id;
      const targetPrioridade = input.prioridade ?? current.prioridade;
      let filaNome = current.fila_nome;
      let filaSlug = current.fila_slug;
      let nextSlaDueAt: Date | null = null;

      if (input.filaId || input.prioridade) {
        const fila = await filasRepository.findById(targetFilaId, tenantId, client);
        if (!fila || !fila.ativa) {
          throw new AppError('Fila não encontrada ou inativa.', 404, 'FILA_NOT_FOUND');
        }
        filaNome = fila.nome;
        filaSlug = fila.slug;
        const slaMinutes = getSlaMinutesForPriority(fila, targetPrioridade);
        nextSlaDueAt = computeSlaDueDate(new Date(current.created_at), slaMinutes);
      }

      const updated = await chamadosRepository.update(
        id,
        tenantId,
        {
          titulo: input.titulo,
          descricao: input.descricao,
          filaId: input.filaId,
          prioridade: input.prioridade,
          solicitanteNome: input.solicitanteNome,
          solicitanteEmail: input.solicitanteEmail,
          slaDueAt: nextSlaDueAt,
        },
        client,
      );

      if (!updated) {
        throw new AppError('Chamado não encontrado.', 404, 'CHAMADO_NOT_FOUND');
      }

      await logsService.recordEvent(
        {
          tenantId,
          actorId: actor.id,
          actorName: actor.name,
          entity: 'chamado',
          entityId: id,
          action: 'updated',
          metadata: { protocolo: current.protocolo, ...input },
        },
        client,
      );

      return enrichChamado({
        ...updated,
        fila_nome: filaNome,
        fila_slug: filaSlug,
      });
    });
  },

  async deleteChamado(
    id: string,
    tenantId: string,
    actor: { id: string; name: string },
  ): Promise<void> {
    await withTransaction(async (client) => {
      const current = await chamadosRepository.findById(id, tenantId, client);
      if (!current) {
        throw new AppError('Chamado não encontrado.', 404, 'CHAMADO_NOT_FOUND');
      }

      await chamadosRepository.remove(id, tenantId, client);

      await logsService.recordEvent(
        {
          tenantId,
          actorId: actor.id,
          actorName: actor.name,
          entity: 'chamado',
          entityId: id,
          action: 'deleted',
          metadata: { protocolo: current.protocolo, titulo: current.titulo },
        },
        client,
      );
    });
  },

  async updateStatus(
    id: string,
    tenantId: string,
    input: UpdateChamadoStatusInput,
    actor: { id: string; name: string },
  ): Promise<ChamadoWithSla> {
    return withTransaction(async (client) => {
      const current = await chamadosRepository.findById(id, tenantId, client);
      if (!current) {
        throw new AppError('Chamado não encontrado.', 404, 'CHAMADO_NOT_FOUND');
      }

      if (!canTransitionStatus(current.status, input.status)) {
        throw new AppError(
          `Transição inválida de "${current.status}" para "${input.status}".`,
          422,
          'INVALID_STATUS_TRANSITION',
          {
            currentStatus: current.status,
            allowedNextStatuses: getAllowedNextStatuses(current.status),
          },
        );
      }

      const updated = await chamadosRepository.updateStatus(
        id,
        tenantId,
        input.status,
        client,
      );
      if (!updated) {
        throw new AppError('Falha ao atualizar status do chamado.', 500, 'UPDATE_FAILED');
      }

      if (input.observacao) {
        await chamadosRepository.createComentario(
          {
            tenantId,
            chamadoId: id,
            autorId: actor.id,
            autorNome: actor.name,
            conteudo: `[Status: ${current.status} -> ${input.status}] ${input.observacao}`,
            interno: true,
          },
          client,
        );
      }

      await notificationDispatcher.dispatch(
        {
          tenantId,
          chamadoId: id,
          tipo: 'status_alterado',
          titulo: `Chamado ${current.protocolo}: status alterado para ${input.status}`,
          mensagem: `${actor.name} moveu "${current.titulo}" de ${current.status} para ${input.status}.`,
        },
        client,
      );

      await logsService.recordEvent(
        {
          tenantId,
          actorId: actor.id,
          actorName: actor.name,
          entity: 'chamado',
          entityId: id,
          action: 'status_changed',
          metadata: {
            protocolo: current.protocolo,
            from: current.status,
            to: input.status,
          },
        },
        client,
      );

      return enrichChamado({
        ...updated,
        fila_nome: current.fila_nome,
        fila_slug: current.fila_slug,
      });
    });
  },

  async assignChamado(
    id: string,
    tenantId: string,
    input: AssignChamadoInput,
    actor: { id: string; name: string },
  ): Promise<ChamadoWithSla> {
    return withTransaction(async (client) => {
      const current = await chamadosRepository.findById(id, tenantId, client);
      if (!current) {
        throw new AppError('Chamado não encontrado.', 404, 'CHAMADO_NOT_FOUND');
      }

      let responsavelNome = input.responsavelNome;
      if (input.responsavelId) {
        const func = await funcionariosRepository.findById(
          input.responsavelId,
          tenantId,
          client,
        );
        if (!func) {
          throw new AppError('Responsável não encontrado na organização.', 404, 'FUNCIONARIO_NOT_FOUND');
        }
        responsavelNome = func.name;
      }

      const updated = await chamadosRepository.assign(
        id,
        tenantId,
        input.responsavelId ?? null,
        responsavelNome,
        client,
      );

      if (!updated) {
        throw new AppError('Falha ao atribuir chamado.', 500, 'ASSIGN_FAILED');
      }

      await notificationDispatcher.dispatch(
        {
          tenantId,
          chamadoId: id,
          tipo: 'atribuicao',
          titulo: `Chamado ${current.protocolo} atribuído a ${responsavelNome}`,
          mensagem: `${actor.name} atribuiu "${current.titulo}" para ${responsavelNome}.`,
        },
        client,
      );

      await logsService.recordEvent(
        {
          tenantId,
          actorId: actor.id,
          actorName: actor.name,
          entity: 'chamado',
          entityId: id,
          action: 'assigned',
          metadata: {
            protocolo: current.protocolo,
            responsavelId: input.responsavelId ?? null,
            responsavelNome,
          },
        },
        client,
      );

      return enrichChamado({
        ...updated,
        fila_nome: current.fila_nome,
        fila_slug: current.fila_slug,
      });
    });
  },

  async listComentarios(
    chamadoId: string,
    tenantId: string,
  ): Promise<ComentarioRecord[]> {
    const chamado = await chamadosRepository.findById(chamadoId, tenantId);
    if (!chamado) {
      throw new AppError('Chamado não encontrado.', 404, 'CHAMADO_NOT_FOUND');
    }
    return chamadosRepository.listComentarios(chamadoId, tenantId);
  },

  async createComentario(
    chamadoId: string,
    tenantId: string,
    input: CreateComentarioInput,
    actor: { id: string; name: string },
  ): Promise<ComentarioRecord> {
    const chamado = await chamadosRepository.findById(chamadoId, tenantId);
    if (!chamado) {
      throw new AppError('Chamado não encontrado.', 404, 'CHAMADO_NOT_FOUND');
    }

    const created = await chamadosRepository.createComentario({
      tenantId,
      chamadoId,
      autorId: actor.id,
      autorNome: input.autorNome ?? actor.name,
      conteudo: input.conteudo,
      interno: input.interno ?? false,
    });

    await logsService.recordEvent({
      tenantId,
      actorId: actor.id,
      actorName: actor.name,
      entity: 'chamado_comentario',
      entityId: created.id,
      action: 'created',
      metadata: {
        chamadoId,
        protocolo: chamado.protocolo,
        interno: created.interno,
      },
    });

    return created;
  },
};

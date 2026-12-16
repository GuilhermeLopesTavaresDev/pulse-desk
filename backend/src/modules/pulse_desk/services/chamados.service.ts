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
import {
  AssignChamadoInput,
  CreateChamadoInput,
  CreateComentarioInput,
  ListChamadosQuery,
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
  async listChamados(queryParams: ListChamadosQuery): Promise<{
    data: ChamadoWithSla[];
    pagination: { page: number; limit: number; total: number; totalPages: number };
  }> {
    const offset = (queryParams.page - 1) * queryParams.limit;
    const [rows, total] = await Promise.all([
      chamadosRepository.list({
        status: queryParams.status,
        prioridade: queryParams.prioridade,
        filaId: queryParams.filaId,
        search: queryParams.search,
        limit: queryParams.limit,
        offset,
      }),
      chamadosRepository.count({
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

  async getChamadoById(id: string): Promise<{
    chamado: ChamadoWithSla;
    comentarios: ComentarioRecord[];
  }> {
    const chamado = await chamadosRepository.findById(id);
    if (!chamado) {
      throw new AppError('Chamado não encontrado.', 404, 'CHAMADO_NOT_FOUND');
    }

    const comentarios = await chamadosRepository.listComentarios(id);
    return { chamado: enrichChamado(chamado), comentarios };
  },

  async createChamado(
    input: CreateChamadoInput,
    actor: { id?: string | null; name: string },
  ): Promise<ChamadoWithSla> {
    return withTransaction(async (client) => {
      const fila = await filasRepository.findById(input.filaId, client);
      if (!fila || !fila.ativa) {
        throw new AppError('Fila não encontrada ou inativa.', 404, 'FILA_NOT_FOUND');
      }

      const slaMinutes = getSlaMinutesForPriority(fila, input.prioridade);
      const slaDueAt = computeSlaDueDate(new Date(), slaMinutes);
      const protocolo = generateProtocolo();

      const created = await chamadosRepository.create(
        {
          protocolo,
          titulo: input.titulo,
          descricao: input.descricao,
          filaId: input.filaId,
          prioridade: input.prioridade,
          solicitanteNome: input.solicitanteNome,
          solicitanteEmail: input.solicitanteEmail,
          responsavelId: input.responsavelId ?? null,
          responsavelNome: input.responsavelNome ?? null,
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
          chamadoId: created.id,
          tipo: 'chamado_criado',
          titulo: notif.titulo,
          mensagem: notif.mensagem,
        },
        client,
      );

      await logsService.recordEvent(
        {
          actorId: actor.id ?? null,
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

  async updateStatus(
    id: string,
    input: UpdateChamadoStatusInput,
    actor: { id?: string | null; name: string },
  ): Promise<ChamadoWithSla> {
    return withTransaction(async (client) => {
      const current = await chamadosRepository.findById(id, client);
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

      const updated = await chamadosRepository.updateStatus(id, input.status, client);
      if (!updated) {
        throw new AppError('Falha ao atualizar status do chamado.', 500, 'UPDATE_FAILED');
      }

      if (input.observacao) {
        await chamadosRepository.createComentario(
          {
            chamadoId: id,
            autorId: actor.id ?? null,
            autorNome: actor.name,
            conteudo: `[Status: ${current.status} -> ${input.status}] ${input.observacao}`,
            interno: true,
          },
          client,
        );
      }

      await notificationDispatcher.dispatch(
        {
          chamadoId: id,
          tipo: 'status_alterado',
          titulo: `Chamado ${current.protocolo}: status alterado para ${input.status}`,
          mensagem: `${actor.name} moveu "${current.titulo}" de ${current.status} para ${input.status}.`,
        },
        client,
      );

      await logsService.recordEvent(
        {
          actorId: actor.id ?? null,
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
    input: AssignChamadoInput,
    actor: { id?: string | null; name: string },
  ): Promise<ChamadoWithSla> {
    return withTransaction(async (client) => {
      const current = await chamadosRepository.findById(id, client);
      if (!current) {
        throw new AppError('Chamado não encontrado.', 404, 'CHAMADO_NOT_FOUND');
      }

      const updated = await chamadosRepository.assign(
        id,
        input.responsavelId ?? null,
        input.responsavelNome,
        client,
      );

      if (!updated) {
        throw new AppError('Falha ao atribuir chamado.', 500, 'ASSIGN_FAILED');
      }

      await notificationDispatcher.dispatch(
        {
          chamadoId: id,
          tipo: 'atribuicao',
          titulo: `Chamado ${current.protocolo} atribuído a ${input.responsavelNome}`,
          mensagem: `${actor.name} atribuiu "${current.titulo}" para ${input.responsavelNome}.`,
        },
        client,
      );

      await logsService.recordEvent(
        {
          actorId: actor.id ?? null,
          actorName: actor.name,
          entity: 'chamado',
          entityId: id,
          action: 'assigned',
          metadata: {
            protocolo: current.protocolo,
            responsavelNome: input.responsavelNome,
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

  async listComentarios(chamadoId: string): Promise<ComentarioRecord[]> {
    const chamado = await chamadosRepository.findById(chamadoId);
    if (!chamado) {
      throw new AppError('Chamado não encontrado.', 404, 'CHAMADO_NOT_FOUND');
    }
    return chamadosRepository.listComentarios(chamadoId);
  },

  async createComentario(
    chamadoId: string,
    input: CreateComentarioInput,
    actor: { id?: string | null; name: string },
  ): Promise<ComentarioRecord> {
    const chamado = await chamadosRepository.findById(chamadoId);
    if (!chamado) {
      throw new AppError('Chamado não encontrado.', 404, 'CHAMADO_NOT_FOUND');
    }

    const created = await chamadosRepository.createComentario({
      chamadoId,
      autorId: actor.id ?? null,
      autorNome: input.autorNome,
      conteudo: input.conteudo,
      interno: input.interno ?? false,
    });

    await logsService.recordEvent({
      actorId: actor.id ?? null,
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

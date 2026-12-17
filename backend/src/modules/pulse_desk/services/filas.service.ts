import { AppError } from '../../../plugins/error-handler.plugin';
import { logsService } from '../../logs/services/logs.service';
import { FilaRecord, filasRepository } from '../repositories/filas.repository';
import { CreateFilaInput, UpdateFilaInput } from '../schemas/filas.schema';

function slugify(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const filasService = {
  async listFilas(tenantId: string): Promise<FilaRecord[]> {
    return filasRepository.list(tenantId);
  },

  async getFilaById(id: string, tenantId: string): Promise<FilaRecord> {
    const fila = await filasRepository.findById(id, tenantId);
    if (!fila) {
      throw new AppError('Fila não encontrada.', 404, 'FILA_NOT_FOUND');
    }
    return fila;
  },

  async createFila(
    tenantId: string,
    input: CreateFilaInput,
    actor: { id: string; name: string },
  ): Promise<FilaRecord> {
    const slug = input.slug ?? slugify(input.nome);
    try {
      const created = await filasRepository.create({
        tenantId,
        nome: input.nome,
        slug,
        descricao: input.descricao ?? '',
        sla_critica_min: input.sla_critica_min,
        sla_alta_min: input.sla_alta_min,
        sla_media_min: input.sla_media_min,
        sla_baixa_min: input.sla_baixa_min,
        ativa: input.ativa ?? true,
      });

      await logsService.recordEvent({
        tenantId,
        actorId: actor.id,
        actorName: actor.name,
        entity: 'fila',
        entityId: created.id,
        action: 'created',
        metadata: {
          nome: created.nome,
          slug: created.slug,
          sla_critica_min: created.sla_critica_min,
        },
      });

      return created;
    } catch (error) {
      const pgCode = (error as { code?: string })?.code;
      if (pgCode === '23505') {
        throw new AppError('Já existe uma fila com este slug nesta organização.', 409, 'FILA_DUPLICATE');
      }
      throw error;
    }
  },

  async updateFila(
    id: string,
    tenantId: string,
    input: UpdateFilaInput,
    actor: { id: string; name: string },
  ): Promise<FilaRecord> {
    const updated = await filasRepository.update(id, tenantId, input);
    if (!updated) {
      throw new AppError('Fila não encontrada.', 404, 'FILA_NOT_FOUND');
    }

    await logsService.recordEvent({
      tenantId,
      actorId: actor.id,
      actorName: actor.name,
      entity: 'fila',
      entityId: updated.id,
      action: 'updated',
      metadata: { ...input },
    });

    return updated;
  },

  async deleteFila(
    id: string,
    tenantId: string,
    actor: { id: string; name: string },
  ): Promise<void> {
    const fila = await filasRepository.findById(id, tenantId);
    if (!fila) {
      throw new AppError('Fila não encontrada.', 404, 'FILA_NOT_FOUND');
    }

    const totalChamados = await filasRepository.countChamados(id, tenantId);
    if (totalChamados > 0) {
      throw new AppError(
        'Não é possível excluir uma fila que possui chamados vinculados. Desative-a em vez de excluir.',
        409,
        'FILA_IN_USE',
        { totalChamados },
      );
    }

    await filasRepository.remove(id, tenantId);

    await logsService.recordEvent({
      tenantId,
      actorId: actor.id,
      actorName: actor.name,
      entity: 'fila',
      entityId: id,
      action: 'deleted',
      metadata: { nome: fila.nome, slug: fila.slug },
    });
  },
};

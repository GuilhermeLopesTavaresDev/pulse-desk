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
  async listFilas(): Promise<FilaRecord[]> {
    return filasRepository.list();
  },

  async getFilaById(id: string): Promise<FilaRecord> {
    const fila = await filasRepository.findById(id);
    if (!fila) {
      throw new AppError('Fila não encontrada.', 404, 'FILA_NOT_FOUND');
    }
    return fila;
  },

  async createFila(
    input: CreateFilaInput,
    actor: { id?: string | null; name: string },
  ): Promise<FilaRecord> {
    const slug = input.slug ?? slugify(input.nome);
    const created = await filasRepository.create({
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
      actorId: actor.id ?? null,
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
  },

  async updateFila(
    id: string,
    input: UpdateFilaInput,
    actor: { id?: string | null; name: string },
  ): Promise<FilaRecord> {
    const updated = await filasRepository.update(id, input);
    if (!updated) {
      throw new AppError('Fila não encontrada.', 404, 'FILA_NOT_FOUND');
    }

    await logsService.recordEvent({
      actorId: actor.id ?? null,
      actorName: actor.name,
      entity: 'fila',
      entityId: updated.id,
      action: 'updated',
      metadata: { ...input },
    });

    return updated;
  },
};

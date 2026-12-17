import { z } from 'zod';

export const prioridadeEnum = z.enum(['critica', 'alta', 'media', 'baixa']);

export const statusEnum = z.enum([
  'aberto',
  'em_andamento',
  'aguardando_cliente',
  'resolvido',
  'fechado',
]);

export const chamadoIdParamsSchema = z.object({
  id: z.string().uuid('ID do chamado inválido'),
});

export const listChamadosQuerySchema = z.object({
  status: statusEnum.optional(),
  prioridade: prioridadeEnum.optional(),
  filaId: z.string().uuid('ID da fila inválido').optional(),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const createChamadoSchema = z.object({
  titulo: z.string().trim().min(4, 'Título deve ter pelo menos 4 caracteres').max(180),
  descricao: z.string().trim().min(8, 'Descrição deve ter pelo menos 8 caracteres').max(4000),
  filaId: z.string().uuid('ID da fila inválido'),
  prioridade: prioridadeEnum,
  solicitanteNome: z.string().trim().min(2, 'Nome do solicitante é obrigatório').max(120),
  solicitanteEmail: z.string().trim().email('E-mail do solicitante inválido').max(160),
  responsavelId: z.string().uuid().nullable().optional(),
  responsavelNome: z.string().trim().min(2).max(120).nullable().optional(),
});

export const updateChamadoSchema = z
  .object({
    titulo: z.string().trim().min(4).max(180).optional(),
    descricao: z.string().trim().min(8).max(4000).optional(),
    filaId: z.string().uuid('ID da fila inválido').optional(),
    prioridade: prioridadeEnum.optional(),
    solicitanteNome: z.string().trim().min(2).max(120).optional(),
    solicitanteEmail: z.string().trim().email().max(160).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualização.',
  });

export const updateChamadoStatusSchema = z.object({
  status: statusEnum,
  observacao: z.string().trim().max(500).optional(),
});

export const assignChamadoSchema = z.object({
  responsavelId: z.string().uuid().nullable().optional().default(null),
  responsavelNome: z.string().trim().min(2, 'Nome do responsável é obrigatório').max(120),
});

export const createComentarioSchema = z.object({
  autorNome: z.string().trim().min(2).max(120).optional(),
  conteudo: z.string().trim().min(2, 'Conteúdo do comentário é obrigatório').max(3000),
  interno: z.boolean().optional().default(false),
});

export type ListChamadosQuery = z.infer<typeof listChamadosQuerySchema>;
export type CreateChamadoInput = z.infer<typeof createChamadoSchema>;
export type UpdateChamadoInput = z.infer<typeof updateChamadoSchema>;
export type UpdateChamadoStatusInput = z.infer<typeof updateChamadoStatusSchema>;
export type AssignChamadoInput = z.infer<typeof assignChamadoSchema>;
export type CreateComentarioInput = z.infer<typeof createComentarioSchema>;

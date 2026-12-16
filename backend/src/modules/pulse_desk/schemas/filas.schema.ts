import { z } from 'zod';

export const filaIdParamsSchema = z.object({
  id: z.string().uuid('ID de fila inválido'),
});

export const createFilaSchema = z.object({
  nome: z.string().trim().min(2, 'Nome da fila é obrigatório').max(100),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug deve conter apenas letras minúsculas, números e hífen')
    .optional(),
  descricao: z.string().trim().max(500).optional().default(''),
  sla_critica_min: z.coerce.number().int().min(5).max(43200),
  sla_alta_min: z.coerce.number().int().min(5).max(43200),
  sla_media_min: z.coerce.number().int().min(5).max(43200),
  sla_baixa_min: z.coerce.number().int().min(5).max(43200),
  ativa: z.boolean().optional().default(true),
});

export const updateFilaSchema = z
  .object({
    nome: z.string().trim().min(2).max(100).optional(),
    descricao: z.string().trim().max(500).optional(),
    sla_critica_min: z.coerce.number().int().min(5).max(43200).optional(),
    sla_alta_min: z.coerce.number().int().min(5).max(43200).optional(),
    sla_media_min: z.coerce.number().int().min(5).max(43200).optional(),
    sla_baixa_min: z.coerce.number().int().min(5).max(43200).optional(),
    ativa: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualização.',
  });

export type CreateFilaInput = z.infer<typeof createFilaSchema>;
export type UpdateFilaInput = z.infer<typeof updateFilaSchema>;

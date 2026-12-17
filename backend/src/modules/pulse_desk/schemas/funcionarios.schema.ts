import { z } from 'zod';

export const funcionarioIdParamsSchema = z.object({
  id: z.string().uuid('ID de funcionário inválido.'),
});

export const createFuncionarioSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  cargo: z.string().trim().min(2).max(100).default('Analista'),
  perfil_id: z.string().uuid('ID de perfil inválido.'),
  password: z.string().min(6).max(128),
  active: z.boolean().optional().default(true),
});

export const updateFuncionarioSchema = z
  .object({
    name: z.string().trim().min(2).max(120).optional(),
    email: z.string().trim().email().max(160).optional(),
    cargo: z.string().trim().min(2).max(100).optional(),
    perfil_id: z.string().uuid('ID de perfil inválido.').optional(),
    password: z.string().min(6).max(128).optional(),
    active: z.boolean().optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualização.',
  });

export type CreateFuncionarioInput = z.infer<typeof createFuncionarioSchema>;
export type UpdateFuncionarioInput = z.infer<typeof updateFuncionarioSchema>;

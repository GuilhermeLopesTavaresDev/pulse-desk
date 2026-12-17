import { z } from 'zod';
import { ALL_SCREENS, ScreenKey } from '../../users/types/rbac.types';

export const screenPermissionSchema = z.object({
  view: z.boolean().default(false),
  create: z.boolean().default(false),
  edit: z.boolean().default(false),
  delete: z.boolean().default(false),
});

const screenKeySchema = z.enum(ALL_SCREENS);

export const permissoesMapSchema = z
  .record(screenKeySchema, screenPermissionSchema)
  .optional()
  .default({});

export const perfilIdParamsSchema = z.object({
  id: z.string().uuid('ID de perfil inválido.'),
});

export const createPerfilSchema = z.object({
  nome: z.string().trim().min(2).max(80),
  descricao: z.string().trim().max(500).optional().default(''),
  permissoes: permissoesMapSchema,
});

export const updatePerfilSchema = z
  .object({
    nome: z.string().trim().min(2).max(80).optional(),
    descricao: z.string().trim().max(500).optional(),
    permissoes: z.record(screenKeySchema, screenPermissionSchema).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo para atualização.',
  });

export type CreatePerfilInput = z.infer<typeof createPerfilSchema>;
export type UpdatePerfilInput = z.infer<typeof updatePerfilSchema>;
export type PartialPermissionMap = Partial<Record<ScreenKey, z.infer<typeof screenPermissionSchema>>>;

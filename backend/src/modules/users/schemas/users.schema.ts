import { z } from 'zod';

export const registerTenantSchema = z.object({
  empresaNome: z.string().trim().min(2).max(120),
  empresaSlug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, 'Slug deve conter apenas letras minúsculas, números e hífens.')
    .optional(),
  adminNome: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  password: z.string().min(6).max(128),
  cargo: z.string().trim().min(2).max(100).optional().default('Administrador'),
});

export const loginUserSchema = z.object({
  email: z.string().trim().email().max(160),
  password: z.string().min(6).max(128),
  tenantSlug: z
    .string()
    .trim()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/)
    .optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(6).max(128),
  newPassword: z.string().min(6).max(128),
});

export type RegisterTenantInput = z.infer<typeof registerTenantSchema>;
export type LoginUserInput = z.infer<typeof loginUserSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

import { z } from 'zod';

export const registerUserSchema = z.object({
  name: z.string().trim().min(2, 'Nome deve ter pelo menos 2 caracteres').max(120),
  email: z.string().trim().email('E-mail inválido').max(160),
  password: z.string().min(6, 'Senha deve ter pelo menos 6 caracteres').max(128),
  role: z.enum(['admin', 'agent', 'viewer']).optional().default('agent'),
});

export const loginUserSchema = z.object({
  email: z.string().trim().email('E-mail inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
});

export type RegisterUserInput = z.infer<typeof registerUserSchema>;
export type LoginUserInput = z.infer<typeof loginUserSchema>;

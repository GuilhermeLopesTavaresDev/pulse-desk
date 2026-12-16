import { z } from 'zod';

export const listSlaRiskQuerySchema = z.object({
  filaId: z.string().uuid('ID de fila inválido').optional(),
  limit: z.coerce.number().int().min(1).max(100).default(30),
});

export const dispatchSlaAlertsBodySchema = z.object({
  filaId: z.string().uuid('ID de fila inválido').optional(),
  forceRenotify: z.boolean().optional().default(false),
});

export type ListSlaRiskQuery = z.infer<typeof listSlaRiskQuerySchema>;
export type DispatchSlaAlertsBody = z.infer<typeof dispatchSlaAlertsBodySchema>;

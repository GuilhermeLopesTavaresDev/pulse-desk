import { z } from 'zod';

export const listNotificationsQuerySchema = z.object({
  onlyUnread: z
    .union([z.boolean(), z.string()])
    .optional()
    .transform((val) => val === true || val === 'true'),
  limit: z.coerce.number().int().min(1).max(200).default(50),
});

export const notificationIdParamsSchema = z.object({
  id: z.string().uuid('ID de notificação inválido'),
});

export type ListNotificationsQuery = z.infer<typeof listNotificationsQuerySchema>;

import { AppError } from '../../../plugins/error-handler.plugin';
import {
  NotificationRecord,
  notificationsRepository,
} from '../repositories/notifications.repository';
import { ListNotificationsQuery } from '../schemas/notifications.schema';

export const notificationsService = {
  async listNotifications(
    tenantId: string,
    queryParams: ListNotificationsQuery,
  ): Promise<NotificationRecord[]> {
    return notificationsRepository.list({
      tenantId,
      onlyUnread: queryParams.onlyUnread,
      limit: queryParams.limit,
    });
  },

  async markAsRead(id: string, tenantId: string): Promise<NotificationRecord> {
    const updated = await notificationsRepository.markAsRead(id, tenantId);
    if (!updated) {
      throw new AppError('Notificação não encontrada.', 404, 'NOTIFICATION_NOT_FOUND');
    }
    return updated;
  },
};

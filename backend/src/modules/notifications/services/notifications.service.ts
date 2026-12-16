import { AppError } from '../../../plugins/error-handler.plugin';
import {
  NotificationRecord,
  notificationsRepository,
} from '../repositories/notifications.repository';
import { ListNotificationsQuery } from '../schemas/notifications.schema';

export const notificationsService = {
  async listNotifications(queryParams: ListNotificationsQuery): Promise<NotificationRecord[]> {
    return notificationsRepository.list({
      onlyUnread: queryParams.onlyUnread,
      limit: queryParams.limit,
    });
  },

  async markAsRead(id: string): Promise<NotificationRecord> {
    const updated = await notificationsRepository.markAsRead(id);
    if (!updated) {
      throw new AppError('Notificação não encontrada.', 404, 'NOTIFICATION_NOT_FOUND');
    }
    return updated;
  },
};

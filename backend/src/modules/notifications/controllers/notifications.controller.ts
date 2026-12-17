import { NextFunction, Request, Response } from 'express';
import { ListNotificationsQuery } from '../schemas/notifications.schema';
import { notificationsService } from '../services/notifications.service';

export const notificationsController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const queryParams = req.query as unknown as ListNotificationsQuery;
      const items = await notificationsService.listNotifications(
        req.tenantId!,
        queryParams,
      );
      const unreadCount = items.filter((item) => !item.lida).length;
      res.status(200).json({ data: items, total: items.length, unreadCount });
    } catch (error) {
      next(error);
    }
  },

  async markRead(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await notificationsService.markAsRead(
        req.params.id,
        req.tenantId!,
      );
      res.status(200).json({ data: updated });
    } catch (error) {
      next(error);
    }
  },
};

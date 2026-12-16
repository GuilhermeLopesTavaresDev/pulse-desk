import { Router } from 'express';
import { notificationsController } from '../controllers/notifications.controller';
import {
  validateListNotifications,
  validateNotificationId,
} from '../middlewares/notifications.middleware';

export const notificationsRouter = Router();

notificationsRouter.get('/', validateListNotifications, notificationsController.list);
notificationsRouter.patch('/:id/read', validateNotificationId, notificationsController.markRead);

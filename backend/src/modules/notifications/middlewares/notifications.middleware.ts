import { validateRequest } from '../../pulse_desk/middlewares/validate.middleware';
import {
  listNotificationsQuerySchema,
  notificationIdParamsSchema,
} from '../schemas/notifications.schema';

export const validateListNotifications = validateRequest({
  query: listNotificationsQuerySchema,
});

export const validateNotificationId = validateRequest({
  params: notificationIdParamsSchema,
});

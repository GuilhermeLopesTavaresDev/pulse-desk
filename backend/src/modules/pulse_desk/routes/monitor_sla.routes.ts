import { Router } from 'express';
import {
  requireAuth,
  requirePermission,
} from '../../users/middlewares/auth.middleware';
import { monitorSlaController } from '../controllers/monitor_sla.controller';
import {
  validateDispatchSlaAlerts,
  validateListSlaRisk,
} from '../middlewares/monitor_sla.middleware';

export const monitorSlaRouter = Router();

monitorSlaRouter.use(requireAuth);

monitorSlaRouter.get(
  '/metrics',
  requirePermission('monitor_sla', 'view'),
  monitorSlaController.metrics,
);
monitorSlaRouter.get(
  '/risco',
  requirePermission('monitor_sla', 'view'),
  validateListSlaRisk,
  monitorSlaController.listRisco,
);
monitorSlaRouter.post(
  '/dispatch-alerts',
  requirePermission('monitor_sla', 'edit'),
  validateDispatchSlaAlerts,
  monitorSlaController.dispatchAlerts,
);

import { Router } from 'express';
import { optionalAuth } from '../../users/middlewares/auth.middleware';
import { monitorSlaController } from '../controllers/monitor_sla.controller';
import {
  validateDispatchSlaAlerts,
  validateListSlaRisk,
} from '../middlewares/monitor_sla.middleware';

export const monitorSlaRouter = Router();

monitorSlaRouter.use(optionalAuth);

monitorSlaRouter.get('/metrics', monitorSlaController.metrics);
monitorSlaRouter.get('/risco', validateListSlaRisk, monitorSlaController.listRisco);
monitorSlaRouter.post(
  '/dispatch-alerts',
  validateDispatchSlaAlerts,
  monitorSlaController.dispatchAlerts,
);

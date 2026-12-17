import { Router } from 'express';
import {
  requireAuth,
  requirePermission,
} from '../../users/middlewares/auth.middleware';
import { kpisController } from '../controllers/kpis.controller';
import { validateKpiRange } from '../middlewares/kpis.middleware';

export const kpisRouter = Router();

kpisRouter.use(requireAuth);

kpisRouter.get(
  '/pessoal',
  requirePermission('kpi_pessoal', 'view'),
  validateKpiRange,
  kpisController.pessoal,
);
kpisRouter.get(
  '/global',
  requirePermission('kpi_global', 'view'),
  validateKpiRange,
  kpisController.global,
);

import { Router } from 'express';
import {
  requireAuth,
  requirePermission,
} from '../../users/middlewares/auth.middleware';
import { logsController } from '../controllers/logs.controller';
import { validateListAuditLogs } from '../middlewares/logs.middleware';

export const logsRouter = Router();

logsRouter.use(requireAuth);
logsRouter.get(
  '/',
  requirePermission('auditoria', 'view'),
  validateListAuditLogs,
  logsController.list,
);

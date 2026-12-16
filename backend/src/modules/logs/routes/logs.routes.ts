import { Router } from 'express';
import { logsController } from '../controllers/logs.controller';
import { validateListAuditLogs } from '../middlewares/logs.middleware';

export const logsRouter = Router();

logsRouter.get('/', validateListAuditLogs, logsController.list);

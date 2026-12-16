import { validateRequest } from '../../pulse_desk/middlewares/validate.middleware';
import { listAuditLogsQuerySchema } from '../schemas/logs.schema';

export const validateListAuditLogs = validateRequest({
  query: listAuditLogsQuerySchema,
});

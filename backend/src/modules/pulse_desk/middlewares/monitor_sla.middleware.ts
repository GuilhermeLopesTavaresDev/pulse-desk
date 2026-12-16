import { validateRequest } from './validate.middleware';
import {
  dispatchSlaAlertsBodySchema,
  listSlaRiskQuerySchema,
} from '../schemas/monitor_sla.schema';

export const validateListSlaRisk = validateRequest({ query: listSlaRiskQuerySchema });
export const validateDispatchSlaAlerts = validateRequest({ body: dispatchSlaAlertsBodySchema });

import { kpiRangeQuerySchema } from '../schemas/kpis.schema';
import { validateRequest } from './validate.middleware';

export const validateKpiRange = validateRequest({ query: kpiRangeQuerySchema });

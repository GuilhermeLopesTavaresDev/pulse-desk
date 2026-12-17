import { z } from 'zod';

export const kpiRangeQuerySchema = z.object({
  range: z.enum(['7d', '30d', '90d', 'all']).default('30d'),
});

export type KpiRangeQuery = z.infer<typeof kpiRangeQuerySchema>;

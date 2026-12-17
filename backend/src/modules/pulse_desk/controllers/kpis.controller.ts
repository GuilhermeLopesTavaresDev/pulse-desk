import { NextFunction, Request, Response } from 'express';
import { KpiRangeQuery } from '../schemas/kpis.schema';
import { kpisService } from '../services/kpis.service';

export const kpisController = {
  async pessoal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { range } = req.query as unknown as KpiRangeQuery;
      const data = await kpisService.getKpiPessoal(
        req.tenantId!,
        req.user!.id,
        range,
      );
      res.status(200).json({ data });
    } catch (error) {
      next(error);
    }
  },

  async global(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { range } = req.query as unknown as KpiRangeQuery;
      const data = await kpisService.getKpiGlobal(req.tenantId!, range);
      res.status(200).json({ data });
    } catch (error) {
      next(error);
    }
  },
};

import { NextFunction, Request, Response } from 'express';
import { ListSlaRiskQuery } from '../schemas/monitor_sla.schema';
import { monitorSlaService } from '../services/monitor_sla.service';

export const monitorSlaController = {
  async metrics(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await monitorSlaService.getMetrics();
      res.status(200).json({ data });
    } catch (error) {
      next(error);
    }
  },

  async listRisco(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const queryParams = req.query as unknown as ListSlaRiskQuery;
      const data = await monitorSlaService.listChamadosEmRisco(queryParams);
      res.status(200).json({ data, total: data.length });
    } catch (error) {
      next(error);
    }
  },

  async dispatchAlerts(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const actor = {
        id: req.authUser?.sub ?? null,
        name: req.authUser?.name ?? 'monitor_sla',
      };
      const result = await monitorSlaService.dispatchAlerts(req.body, actor);
      res.status(200).json({ data: result });
    } catch (error) {
      next(error);
    }
  },
};

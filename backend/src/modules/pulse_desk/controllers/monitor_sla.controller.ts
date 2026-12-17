import { NextFunction, Request, Response } from 'express';
import { ListSlaRiskQuery } from '../schemas/monitor_sla.schema';
import { monitorSlaService } from '../services/monitor_sla.service';

export const monitorSlaController = {
  async metrics(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const metrics = await monitorSlaService.getMetrics(req.tenantId!);
      res.status(200).json({ data: metrics });
    } catch (error) {
      next(error);
    }
  },

  async listRisco(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const queryParams = req.query as unknown as ListSlaRiskQuery;
      const items = await monitorSlaService.listChamadosEmRisco(
        req.tenantId!,
        queryParams,
      );
      res.status(200).json({ data: items, total: items.length });
    } catch (error) {
      next(error);
    }
  },

  async dispatchAlerts(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await monitorSlaService.dispatchAlerts(
        req.tenantId!,
        req.body,
        { id: req.user!.id, name: req.user!.name },
      );
      res.status(200).json({ data: result });
    } catch (error) {
      next(error);
    }
  },
};

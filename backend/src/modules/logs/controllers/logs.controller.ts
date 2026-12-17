import { NextFunction, Request, Response } from 'express';
import { ListAuditLogsQuery } from '../schemas/logs.schema';
import { logsService } from '../services/logs.service';

export const logsController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const queryParams = req.query as unknown as ListAuditLogsQuery;
      const items = await logsService.listAuditLogs(req.tenantId!, queryParams);
      res.status(200).json({ data: items, total: items.length });
    } catch (error) {
      next(error);
    }
  },
};

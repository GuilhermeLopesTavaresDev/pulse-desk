import { NextFunction, Request, Response } from 'express';
import { TableKey } from '../schemas/configuracoes.schema';
import { configuracoesService } from '../services/configuracoes.service';

export const configuracoesController = {
  async get(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await configuracoesService.getConfiguracoes(
        req.tenantId!,
        req.user!.id,
      );
      res.status(200).json({ data });
    } catch (error) {
      next(error);
    }
  },

  async updateTema(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await configuracoesService.updateTema(
        req.tenantId!,
        req.body,
        { id: req.user!.id, name: req.user!.name },
      );
      res.status(200).json({ data: updated });
    } catch (error) {
      next(error);
    }
  },

  async updateTableConfig(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await configuracoesService.updateTableConfig(
        req.tenantId!,
        req.params.tableKey as TableKey,
        req.body,
        req.user!,
      );
      res.status(200).json({ data: result });
    } catch (error) {
      next(error);
    }
  },

  async resetTableConfig(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await configuracoesService.resetUserTableConfig(
        req.tenantId!,
        req.user!.id,
        req.params.tableKey as TableKey,
      );
      res.status(200).json({ data: result });
    } catch (error) {
      next(error);
    }
  },
};

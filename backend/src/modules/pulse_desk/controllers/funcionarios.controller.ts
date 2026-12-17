import { NextFunction, Request, Response } from 'express';
import { funcionariosService } from '../services/funcionarios.service';

export const funcionariosController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await funcionariosService.list(req.tenantId!);
      res.status(200).json({ data, total: data.length });
    } catch (error) {
      next(error);
    }
  },

  async listOptions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await funcionariosService.listOptions(req.tenantId!);
      res.status(200).json({ data, total: data.length });
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const created = await funcionariosService.create(req.tenantId!, req.body, {
        id: req.user!.id,
        name: req.user!.name,
      });
      res.status(201).json({ data: created });
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await funcionariosService.update(
        req.params.id,
        req.tenantId!,
        req.body,
        { id: req.user!.id, name: req.user!.name },
      );
      res.status(200).json({ data: updated });
    } catch (error) {
      next(error);
    }
  },

  async remove(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await funcionariosService.remove(req.params.id, req.tenantId!, {
        id: req.user!.id,
        name: req.user!.name,
      });
      res.status(200).json({ deleted: true });
    } catch (error) {
      next(error);
    }
  },
};

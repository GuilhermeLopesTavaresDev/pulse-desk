import { NextFunction, Request, Response } from 'express';
import { filasService } from '../services/filas.service';

export const filasController = {
  async list(_req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await filasService.listFilas();
      res.status(200).json({ data, total: data.length });
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const data = await filasService.getFilaById(req.params.id);
      res.status(200).json({ data });
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const actor = {
        id: req.authUser?.sub ?? null,
        name: req.authUser?.name ?? 'operador',
      };
      const data = await filasService.createFila(req.body, actor);
      res.status(201).json({ data });
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const actor = {
        id: req.authUser?.sub ?? null,
        name: req.authUser?.name ?? 'operador',
      };
      const data = await filasService.updateFila(req.params.id, req.body, actor);
      res.status(200).json({ data });
    } catch (error) {
      next(error);
    }
  },
};

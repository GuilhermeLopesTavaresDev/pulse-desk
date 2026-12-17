import { NextFunction, Request, Response } from 'express';
import { filasService } from '../services/filas.service';

export const filasController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filas = await filasService.listFilas(req.tenantId!);
      res.status(200).json({ data: filas, total: filas.length });
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const fila = await filasService.getFilaById(req.params.id, req.tenantId!);
      res.status(200).json({ data: fila });
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const created = await filasService.createFila(req.tenantId!, req.body, {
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
      const updated = await filasService.updateFila(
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
      await filasService.deleteFila(req.params.id, req.tenantId!, {
        id: req.user!.id,
        name: req.user!.name,
      });
      res.status(200).json({ deleted: true });
    } catch (error) {
      next(error);
    }
  },
};

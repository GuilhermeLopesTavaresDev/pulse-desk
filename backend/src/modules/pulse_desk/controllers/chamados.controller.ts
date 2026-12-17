import { NextFunction, Request, Response } from 'express';
import { ListChamadosQuery } from '../schemas/chamados.schema';
import { chamadosService } from '../services/chamados.service';

export const chamadosController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const queryParams = req.query as unknown as ListChamadosQuery;
      const result = await chamadosService.listChamados(req.tenantId!, queryParams);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await chamadosService.getChamadoById(
        req.params.id,
        req.tenantId!,
      );
      res.status(200).json({ data: result });
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const created = await chamadosService.createChamado(
        req.tenantId!,
        req.body,
        { id: req.user!.id, name: req.user!.name },
      );
      res.status(201).json({ data: created });
    } catch (error) {
      next(error);
    }
  },

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await chamadosService.updateChamado(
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
      await chamadosService.deleteChamado(req.params.id, req.tenantId!, {
        id: req.user!.id,
        name: req.user!.name,
      });
      res.status(200).json({ deleted: true });
    } catch (error) {
      next(error);
    }
  },

  async updateStatus(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const updated = await chamadosService.updateStatus(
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

  async assign(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const updated = await chamadosService.assignChamado(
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

  async listComentarios(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const comentarios = await chamadosService.listComentarios(
        req.params.id,
        req.tenantId!,
      );
      res.status(200).json({ data: comentarios, total: comentarios.length });
    } catch (error) {
      next(error);
    }
  },

  async createComentario(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const created = await chamadosService.createComentario(
        req.params.id,
        req.tenantId!,
        req.body,
        { id: req.user!.id, name: req.user!.name },
      );
      res.status(201).json({ data: created });
    } catch (error) {
      next(error);
    }
  },
};

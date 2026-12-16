import { NextFunction, Request, Response } from 'express';
import { ListChamadosQuery } from '../schemas/chamados.schema';
import { chamadosService } from '../services/chamados.service';

export const chamadosController = {
  async list(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const queryParams = req.query as unknown as ListChamadosQuery;
      const result = await chamadosService.listChamados(queryParams);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await chamadosService.getChamadoById(req.params.id);
      res.status(200).json({ data: result.chamado, comentarios: result.comentarios });
    } catch (error) {
      next(error);
    }
  },

  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const actor = {
        id: req.authUser?.sub ?? null,
        name: req.authUser?.name ?? req.body.solicitanteNome ?? 'operador',
      };
      const created = await chamadosService.createChamado(req.body, actor);
      res.status(201).json({ data: created });
    } catch (error) {
      next(error);
    }
  },

  async updateStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const actor = {
        id: req.authUser?.sub ?? null,
        name: req.authUser?.name ?? 'operador',
      };
      const updated = await chamadosService.updateStatus(req.params.id, req.body, actor);
      res.status(200).json({ data: updated });
    } catch (error) {
      next(error);
    }
  },

  async assign(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const actor = {
        id: req.authUser?.sub ?? null,
        name: req.authUser?.name ?? 'operador',
      };
      const updated = await chamadosService.assignChamado(req.params.id, req.body, actor);
      res.status(200).json({ data: updated });
    } catch (error) {
      next(error);
    }
  },

  async listComentarios(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const comentarios = await chamadosService.listComentarios(req.params.id);
      res.status(200).json({ data: comentarios, total: comentarios.length });
    } catch (error) {
      next(error);
    }
  },

  async createComentario(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const actor = {
        id: req.authUser?.sub ?? null,
        name: req.authUser?.name ?? req.body.autorNome ?? 'operador',
      };
      const created = await chamadosService.createComentario(req.params.id, req.body, actor);
      res.status(201).json({ data: created });
    } catch (error) {
      next(error);
    }
  },
};

import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../../plugins/error-handler.plugin';
import { usersService } from '../services/users.service';

export const usersController = {
  async registerTenant(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      const result = await usersService.registerTenant(req.body);
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  },

  async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await usersService.login(req.body);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  },

  async me(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (!req.user || !req.tenantId) {
        throw new AppError('Usuário não autenticado.', 401, 'UNAUTHORIZED');
      }
      const session = await usersService.getSession(
        req.user.id,
        req.tenantId,
        req.user,
      );
      res.status(200).json(session);
    } catch (error) {
      next(error);
    }
  },

  async changePassword(
    req: Request,
    res: Response,
    next: NextFunction,
  ): Promise<void> {
    try {
      if (!req.user || !req.tenantId) {
        throw new AppError('Usuário não autenticado.', 401, 'UNAUTHORIZED');
      }
      await usersService.changePassword(
        req.user.id,
        req.tenantId,
        req.user.name,
        req.body,
      );
      res.status(200).json({ updated: true });
    } catch (error) {
      next(error);
    }
  },
};

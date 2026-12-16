import { NextFunction, Request, Response } from 'express';
import { AppError } from '../../../plugins/error-handler.plugin';
import { usersService } from '../services/users.service';

export const usersController = {
  async register(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await usersService.register(req.body);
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
      if (!req.authUser) {
        throw new AppError('Usuário não autenticado.', 401, 'UNAUTHORIZED');
      }
      const user = await usersService.getProfile(req.authUser.sub);
      res.status(200).json({ user });
    } catch (error) {
      next(error);
    }
  },
};

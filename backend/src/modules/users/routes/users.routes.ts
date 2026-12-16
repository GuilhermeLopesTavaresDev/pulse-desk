import { Router } from 'express';
import { authRateLimiter } from '../../../plugins/security.plugin';
import { validateRequest } from '../../pulse_desk/middlewares/validate.middleware';
import { usersController } from '../controllers/users.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import { loginUserSchema, registerUserSchema } from '../schemas/users.schema';

export const usersRouter = Router();

usersRouter.post(
  '/register',
  authRateLimiter,
  validateRequest({ body: registerUserSchema }),
  usersController.register,
);

usersRouter.post(
  '/login',
  authRateLimiter,
  validateRequest({ body: loginUserSchema }),
  usersController.login,
);

usersRouter.get('/me', requireAuth, usersController.me);

import { Router } from 'express';
import { authRateLimiter } from '../../../plugins/security.plugin';
import { validateRequest } from '../../pulse_desk/middlewares/validate.middleware';
import { usersController } from '../controllers/users.controller';
import { requireAuth } from '../middlewares/auth.middleware';
import {
  changePasswordSchema,
  loginUserSchema,
  registerTenantSchema,
} from '../schemas/users.schema';

export const usersRouter = Router();

usersRouter.post(
  '/register-tenant',
  authRateLimiter,
  validateRequest({ body: registerTenantSchema }),
  usersController.registerTenant,
);

usersRouter.post(
  '/login',
  authRateLimiter,
  validateRequest({ body: loginUserSchema }),
  usersController.login,
);

usersRouter.get('/me', requireAuth, usersController.me);

usersRouter.patch(
  '/password',
  requireAuth,
  validateRequest({ body: changePasswordSchema }),
  usersController.changePassword,
);

import { Router } from 'express';
import {
  requireAuth,
  requirePermission,
} from '../../users/middlewares/auth.middleware';
import { perfisController } from '../controllers/perfis.controller';
import {
  validateCreatePerfil,
  validatePerfilId,
  validateUpdatePerfil,
} from '../middlewares/perfis.middleware';

export const perfisRouter = Router();

perfisRouter.use(requireAuth);

perfisRouter.get('/', requirePermission('perfis', 'view'), perfisController.list);
perfisRouter.post(
  '/',
  requirePermission('perfis', 'create'),
  validateCreatePerfil,
  perfisController.create,
);
perfisRouter.put(
  '/:id',
  requirePermission('perfis', 'edit'),
  validateUpdatePerfil,
  perfisController.update,
);
perfisRouter.delete(
  '/:id',
  requirePermission('perfis', 'delete'),
  validatePerfilId,
  perfisController.remove,
);

import { Router } from 'express';
import {
  requireAuth,
  requirePermission,
} from '../../users/middlewares/auth.middleware';
import { filasController } from '../controllers/filas.controller';
import {
  validateCreateFila,
  validateFilaId,
  validateUpdateFila,
} from '../middlewares/filas.middleware';

export const filasRouter = Router();

filasRouter.use(requireAuth);

filasRouter.get('/', requirePermission('filas', 'view'), filasController.list);
filasRouter.get(
  '/:id',
  requirePermission('filas', 'view'),
  validateFilaId,
  filasController.getById,
);
filasRouter.post(
  '/',
  requirePermission('filas', 'create'),
  validateCreateFila,
  filasController.create,
);
filasRouter.put(
  '/:id',
  requirePermission('filas', 'edit'),
  validateUpdateFila,
  filasController.update,
);
filasRouter.delete(
  '/:id',
  requirePermission('filas', 'delete'),
  validateFilaId,
  filasController.remove,
);

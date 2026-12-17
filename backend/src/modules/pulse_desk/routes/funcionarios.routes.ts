import { Router } from 'express';
import {
  requireAuth,
  requirePermission,
} from '../../users/middlewares/auth.middleware';
import { funcionariosController } from '../controllers/funcionarios.controller';
import {
  validateCreateFuncionario,
  validateFuncionarioId,
  validateUpdateFuncionario,
} from '../middlewares/funcionarios.middleware';

export const funcionariosRouter = Router();

funcionariosRouter.use(requireAuth);

funcionariosRouter.get('/options', funcionariosController.listOptions);
funcionariosRouter.get(
  '/',
  requirePermission('funcionarios', 'view'),
  funcionariosController.list,
);
funcionariosRouter.post(
  '/',
  requirePermission('funcionarios', 'create'),
  validateCreateFuncionario,
  funcionariosController.create,
);
funcionariosRouter.put(
  '/:id',
  requirePermission('funcionarios', 'edit'),
  validateUpdateFuncionario,
  funcionariosController.update,
);
funcionariosRouter.delete(
  '/:id',
  requirePermission('funcionarios', 'delete'),
  validateFuncionarioId,
  funcionariosController.remove,
);

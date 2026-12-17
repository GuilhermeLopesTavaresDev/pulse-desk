import { Router } from 'express';
import {
  requireAuth,
  requirePermission,
} from '../../users/middlewares/auth.middleware';
import { chamadosController } from '../controllers/chamados.controller';
import {
  validateAssignChamado,
  validateChamadoId,
  validateCreateChamado,
  validateCreateComentario,
  validateListChamados,
  validateUpdateChamado,
  validateUpdateChamadoStatus,
} from '../middlewares/chamados.middleware';

export const chamadosRouter = Router();

chamadosRouter.use(requireAuth);

chamadosRouter.get(
  '/',
  requirePermission('chamados', 'view'),
  validateListChamados,
  chamadosController.list,
);
chamadosRouter.get(
  '/:id',
  requirePermission('chamados', 'view'),
  validateChamadoId,
  chamadosController.getById,
);
chamadosRouter.post(
  '/',
  requirePermission('chamados', 'create'),
  validateCreateChamado,
  chamadosController.create,
);
chamadosRouter.put(
  '/:id',
  requirePermission('chamados', 'edit'),
  validateUpdateChamado,
  chamadosController.update,
);
chamadosRouter.delete(
  '/:id',
  requirePermission('chamados', 'delete'),
  validateChamadoId,
  chamadosController.remove,
);
chamadosRouter.patch(
  '/:id/status',
  requirePermission('chamados', 'edit'),
  validateUpdateChamadoStatus,
  chamadosController.updateStatus,
);
chamadosRouter.patch(
  '/:id/assign',
  requirePermission('chamados', 'edit'),
  validateAssignChamado,
  chamadosController.assign,
);
chamadosRouter.get(
  '/:id/comentarios',
  requirePermission('chamados', 'view'),
  validateChamadoId,
  chamadosController.listComentarios,
);
chamadosRouter.post(
  '/:id/comentarios',
  requirePermission('chamados', 'edit'),
  validateCreateComentario,
  chamadosController.createComentario,
);

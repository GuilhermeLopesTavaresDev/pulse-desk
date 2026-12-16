import { Router } from 'express';
import { optionalAuth } from '../../users/middlewares/auth.middleware';
import { chamadosController } from '../controllers/chamados.controller';
import {
  validateAssignChamado,
  validateChamadoId,
  validateCreateChamado,
  validateCreateComentario,
  validateListChamados,
  validateUpdateChamadoStatus,
} from '../middlewares/chamados.middleware';

export const chamadosRouter = Router();

chamadosRouter.use(optionalAuth);

chamadosRouter.get('/', validateListChamados, chamadosController.list);
chamadosRouter.get('/:id', validateChamadoId, chamadosController.getById);
chamadosRouter.post('/', validateCreateChamado, chamadosController.create);
chamadosRouter.patch('/:id/status', validateUpdateChamadoStatus, chamadosController.updateStatus);
chamadosRouter.patch('/:id/assign', validateAssignChamado, chamadosController.assign);
chamadosRouter.get('/:id/comentarios', validateChamadoId, chamadosController.listComentarios);
chamadosRouter.post('/:id/comentarios', validateCreateComentario, chamadosController.createComentario);

import { Router } from 'express';
import { optionalAuth } from '../../users/middlewares/auth.middleware';
import { filasController } from '../controllers/filas.controller';
import {
  validateCreateFila,
  validateFilaId,
  validateUpdateFila,
} from '../middlewares/filas.middleware';

export const filasRouter = Router();

filasRouter.use(optionalAuth);

filasRouter.get('/', filasController.list);
filasRouter.get('/:id', validateFilaId, filasController.getById);
filasRouter.post('/', validateCreateFila, filasController.create);
filasRouter.put('/:id', validateUpdateFila, filasController.update);

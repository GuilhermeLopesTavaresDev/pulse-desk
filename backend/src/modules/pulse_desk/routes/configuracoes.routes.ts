import { Router } from 'express';
import {
  requireAuth,
  requirePermission,
} from '../../users/middlewares/auth.middleware';
import { configuracoesController } from '../controllers/configuracoes.controller';
import {
  validateTableKeyParams,
  validateUpdateTableConfig,
  validateUpdateTheme,
} from '../middlewares/configuracoes.middleware';

export const configuracoesRouter = Router();

configuracoesRouter.use(requireAuth);

configuracoesRouter.get('/', configuracoesController.get);
configuracoesRouter.put(
  '/tema',
  requirePermission('configuracoes', 'edit'),
  validateUpdateTheme,
  configuracoesController.updateTema,
);
configuracoesRouter.put(
  '/tabelas/:tableKey',
  validateUpdateTableConfig,
  configuracoesController.updateTableConfig,
);
configuracoesRouter.delete(
  '/tabelas/:tableKey',
  validateTableKeyParams,
  configuracoesController.resetTableConfig,
);

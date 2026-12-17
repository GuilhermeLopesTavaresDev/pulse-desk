import { Router } from 'express';
import { chamadosRouter } from './chamados.routes';
import { configuracoesRouter } from './configuracoes.routes';
import { filasRouter } from './filas.routes';
import { funcionariosRouter } from './funcionarios.routes';
import { kpisRouter } from './kpis.routes';
import { monitorSlaRouter } from './monitor_sla.routes';
import { perfisRouter } from './perfis.routes';

export const pulseDeskRouter = Router();

pulseDeskRouter.use('/filas', filasRouter);
pulseDeskRouter.use('/chamados', chamadosRouter);
pulseDeskRouter.use('/monitor-sla', monitorSlaRouter);
pulseDeskRouter.use('/perfis', perfisRouter);
pulseDeskRouter.use('/funcionarios', funcionariosRouter);
pulseDeskRouter.use('/kpis', kpisRouter);
pulseDeskRouter.use('/configuracoes', configuracoesRouter);

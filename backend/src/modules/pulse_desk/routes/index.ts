import { Router } from 'express';
import { chamadosRouter } from './chamados.routes';
import { filasRouter } from './filas.routes';
import { monitorSlaRouter } from './monitor_sla.routes';

export const pulseDeskRouter = Router();

pulseDeskRouter.use('/filas', filasRouter);
pulseDeskRouter.use('/chamados', chamadosRouter);
pulseDeskRouter.use('/monitor-sla', monitorSlaRouter);

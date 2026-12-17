import express, { Express, Request, Response } from 'express';
import { query } from './config/database';
import { env } from './config/env';
import { logsRouter } from './modules/logs/routes/logs.routes';
import { notificationsRouter } from './modules/notifications/routes/notifications.routes';
import { pulseDeskRouter } from './modules/pulse_desk/routes';
import { loadSql } from './modules/pulse_desk/utils/sql-loader.util';
import { usersRouter } from './modules/users/routes/users.routes';
import { errorHandler, notFoundHandler } from './plugins/error-handler.plugin';
import { requestIdMiddleware } from './plugins/request-id.plugin';
import { applySecurityPlugins } from './plugins/security.plugin';

export function createApp(): Express {
  const app = express();

  app.use(requestIdMiddleware);
  applySecurityPlugins(app);

  app.get('/health', async (req: Request, res: Response) => {
    let database: 'up' | 'down' = 'down';

    if (env.NODE_ENV !== 'test') {
      try {
        const pingSql = loadSql('pulse_desk/sql/health/ping.sql');
        await query(pingSql);
        database = 'up';
      } catch {
        database = 'down';
      }
    }

    res.status(200).json({
      status: 'ok',
      database,
      service: 'pulse-desk-backend',
      timestamp: new Date().toISOString(),
      requestId: req.requestId,
    });
  });

  app.use('/api/auth', usersRouter);
  app.use('/api/notifications', notificationsRouter);
  app.use('/api/logs', logsRouter);
  app.use('/api', pulseDeskRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}

export const app = createApp();

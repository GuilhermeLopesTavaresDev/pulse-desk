import { app } from './app';
import { closeDatabase } from './config/database';
import { env } from './config/env';
import { logger } from './logs/logger';
import {
  startSlaScheduler,
  stopSlaScheduler,
} from './modules/pulse_desk/services/sla-scheduler.service';

const server = app.listen(env.PORT, () => {
  logger.info(
    { port: env.PORT, env: env.NODE_ENV },
    'Pulse Desk backend listening',
  );
  startSlaScheduler();
});

function gracefulShutdown(signal: string): void {
  logger.info({ signal }, 'Shutdown signal received');
  stopSlaScheduler();
  server.close(async () => {
    await closeDatabase();
    logger.info('HTTP server and database pool closed cleanly');
    process.exit(0);
  });
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

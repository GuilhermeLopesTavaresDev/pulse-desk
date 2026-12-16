import fs from 'node:fs';
import path from 'node:path';
import pino, { DestinationStream, Logger } from 'pino';
import { env } from '../config/env';

function createLogger(): Logger {
  const baseOptions = {
    level: env.NODE_ENV === 'test' ? 'silent' : env.LOG_LEVEL,
    base: { service: 'pulse-desk-backend', env: env.NODE_ENV },
    timestamp: pino.stdTimeFunctions.isoTime,
  };

  if (env.NODE_ENV === 'test') {
    return pino(baseOptions);
  }

  const logsDir = path.resolve(process.cwd(), 'logs');
  fs.mkdirSync(logsDir, { recursive: true });
  const logFilePath = path.join(logsDir, 'app.log');
  const fileStream = fs.createWriteStream(logFilePath, { flags: 'a' });

  const streams: Array<{ stream: DestinationStream }> = [
    { stream: process.stdout },
    { stream: fileStream },
  ];

  return pino(baseOptions, pino.multistream(streams));
}

export const logger = createLogger();

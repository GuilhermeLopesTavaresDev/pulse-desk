import fs from 'node:fs';
import path from 'node:path';
import { pool, closeDatabase } from '../src/config/database';
import { logger } from '../src/logs/logger';

async function runSeed(): Promise<void> {
  const seedPath = path.resolve(
    __dirname,
    '..',
    'src',
    'modules',
    'pulse_desk',
    'sql',
    'migrations',
    '002_seed.sql',
  );

  const sqlContent = fs.readFileSync(seedPath, 'utf8');
  logger.info({ seedPath }, 'Executing seed file');
  await pool.query(sqlContent);
  logger.info('Seed completed successfully');
}

runSeed()
  .catch((err) => {
    logger.error({ err }, 'Seed execution failed');
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase();
  });

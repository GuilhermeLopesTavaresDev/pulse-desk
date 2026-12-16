import fs from 'node:fs';
import path from 'node:path';
import { pool, closeDatabase } from '../src/config/database';
import { logger } from '../src/logs/logger';

async function runMigrations(): Promise<void> {
  const migrationsDir = path.resolve(
    __dirname,
    '..',
    'src',
    'modules',
    'pulse_desk',
    'sql',
    'migrations',
  );

  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql') && !file.includes('seed'))
    .sort((a, b) => a.localeCompare(b));

  for (const file of files) {
    const fullPath = path.join(migrationsDir, file);
    const sqlContent = fs.readFileSync(fullPath, 'utf8');
    logger.info({ file }, 'Executing migration file');
    await pool.query(sqlContent);
  }

  logger.info({ count: files.length }, 'Migrations completed successfully');
}

runMigrations()
  .catch((err) => {
    logger.error({ err }, 'Migration execution failed');
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase();
  });

import fs from 'node:fs';
import path from 'node:path';

const sqlCache = new Map<string, string>();
const MODULES_ROOT = path.resolve(__dirname, '..', '..');

/**
 * Loads and caches a .sql file relative to src/modules (or dist/modules).
 * Example: loadSql('pulse_desk/sql/filas/list_filas.sql')
 */
export function loadSql(relativePathFromModules: string): string {
  const normalized = relativePathFromModules.replace(/^\/+/, '');
  const cached = sqlCache.get(normalized);
  if (cached !== undefined) {
    return cached;
  }

  const fullPath = path.resolve(MODULES_ROOT, normalized);
  if (!fullPath.startsWith(MODULES_ROOT)) {
    throw new Error(`Invalid SQL path traversal attempt: ${relativePathFromModules}`);
  }

  if (!fs.existsSync(fullPath)) {
    throw new Error(`SQL file not found: ${fullPath}`);
  }

  const content = fs.readFileSync(fullPath, 'utf8').trim();
  if (!content) {
    throw new Error(`SQL file is empty: ${fullPath}`);
  }

  sqlCache.set(normalized, content);
  return content;
}

export function clearSqlCache(): void {
  sqlCache.clear();
}

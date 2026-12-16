import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '..');

const TARGET_DIRS = [
  path.join(backendRoot, 'src'),
  path.join(backendRoot, 'scripts'),
];

const SQL_PATTERNS = [
  { name: 'SELECT ... FROM', regex: /\bSELECT\b[\s\S]{0,200}\bFROM\b/i },
  { name: 'INSERT INTO', regex: /\bINSERT\s+INTO\b/i },
  { name: 'UPDATE ... SET', regex: /\bUPDATE\b[\s\S]{0,120}\bSET\b/i },
  { name: 'DELETE FROM', regex: /\bDELETE\s+FROM\b/i },
  { name: 'CREATE TABLE', regex: /\bCREATE\s+TABLE\b/i },
  { name: 'ALTER TABLE', regex: /\bALTER\s+TABLE\b/i },
  { name: 'DROP TABLE', regex: /\bDROP\s+TABLE\b/i },
];

function collectTsFiles(dir) {
  if (!fs.existsSync(dir)) {
    return [];
  }

  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTsFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.ts')) {
      results.push(fullPath);
    }
  }

  return results;
}

const files = TARGET_DIRS.flatMap(collectTsFiles);
const violations = [];

for (const filePath of files) {
  const content = fs.readFileSync(filePath, 'utf8');
  const relativePath = path.relative(backendRoot, filePath);

  for (const pattern of SQL_PATTERNS) {
    const match = content.match(pattern.regex);
    if (match) {
      const lineNumber = content.slice(0, match.index ?? 0).split('\n').length;
      violations.push({
        file: relativePath,
        line: lineNumber,
        rule: pattern.name,
        snippet: match[0].replace(/\s+/g, ' ').slice(0, 80),
      });
    }
  }
}

if (violations.length > 0) {
  console.error('[check-no-inline-sql] Inline SQL detected in TypeScript files:');
  for (const v of violations) {
    console.error(`  - ${v.file}:${v.line} [${v.rule}] -> "${v.snippet}"`);
  }
  process.exit(1);
}

console.log(`[check-no-inline-sql] OK: scanned ${files.length} .ts files, zero inline SQL found.`);

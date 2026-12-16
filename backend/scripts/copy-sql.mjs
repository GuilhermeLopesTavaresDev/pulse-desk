import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const backendRoot = path.resolve(__dirname, '..');
const srcDir = path.join(backendRoot, 'src');
const distDir = path.join(backendRoot, 'dist');

function copySqlRecursive(currentSrcDir, currentDistDir) {
  if (!fs.existsSync(currentSrcDir)) {
    return 0;
  }

  let copiedCount = 0;
  const entries = fs.readdirSync(currentSrcDir, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(currentSrcDir, entry.name);
    const distPath = path.join(currentDistDir, entry.name);

    if (entry.isDirectory()) {
      copiedCount += copySqlRecursive(srcPath, distPath);
    } else if (entry.isFile() && entry.name.endsWith('.sql')) {
      fs.mkdirSync(currentDistDir, { recursive: true });
      fs.copyFileSync(srcPath, distPath);
      copiedCount += 1;
    }
  }

  return copiedCount;
}

const total = copySqlRecursive(srcDir, distDir);
console.log(`[copy-sql] Copied ${total} .sql files from src/ to dist/`);

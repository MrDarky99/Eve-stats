import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {spawnSync} from 'node:child_process';

const root = process.cwd();
const htmlPath = path.join(root, 'index.html');
const buildPath = path.join(root, 'scripts', 'build-data.mjs');
const html = fs.readFileSync(htmlPath, 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)];
if (!scripts.length) throw new Error('No inline JavaScript blocks found in index.html.');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'eve-ledger-check-'));
let checked = 0;
try {
  for (let i = 0; i < scripts.length; i++) {
    const file = path.join(tmp, `inline-${i + 1}.js`);
    fs.writeFileSync(file, scripts[i][1]);
    const result = spawnSync(process.execPath, ['--check', file], {encoding: 'utf8'});
    if (result.status !== 0) {
      process.stderr.write(result.stderr || result.stdout || `Syntax check failed: ${file}\n`);
      process.exitCode = 1;
      throw new Error(`Inline script ${i + 1} failed syntax validation.`);
    }
    checked++;
  }
  const build = spawnSync(process.execPath, ['--check', buildPath], {encoding: 'utf8'});
  if (build.status !== 0) {
    process.stderr.write(build.stderr || build.stdout || 'Build script syntax check failed.\n');
    process.exitCode = 1;
    throw new Error('scripts/build-data.mjs failed syntax validation.');
  }
  console.log(`Syntax OK: ${checked} inline script blocks + scripts/build-data.mjs`);
} finally {
  fs.rmSync(tmp, {recursive: true, force: true});
}

import { randomUUID } from 'node:crypto';
import { linkSync, lstatSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

function installed(file, shim) {
  try {
    if (lstatSync(file).isFile() && readFileSync(file).equals(shim)) return true;
  } catch (error) {
    if (error.code === 'ENOENT') return false;
    throw error;
  }
  throw new Error(`Existing shell left untouched: ${file}`);
}

function repair(bin, source) {
  if (!lstatSync(join(bin, 'goose.exe')).isFile()) throw new Error(`Goose executable not found in ${bin}`);
  const shim = readFileSync(source);
  if (!shim.length) throw new Error(`Saved shim is empty: ${source}`);
  const target = join(bin, 'sh.exe');
  if (installed(target, shim)) return 'Goose shim already installed.';
  const temporary = join(bin, `.dotpals-sh-${randomUUID()}.tmp`);
  try {
    writeFileSync(temporary, shim, { flag: 'wx' });
    // Publish the complete file without replacing a shell added during repair.
    try { linkSync(temporary, target); }
    catch (error) {
      if (error.code === 'EEXIST' && installed(target, shim)) return 'Goose shim already installed.';
      throw error;
    }
    return 'Goose shim restored.';
  } finally {
    rmSync(temporary, { force: true });
  }
}

try {
  const [bin, source, ...extra] = process.argv.slice(2);
  if (extra.length || (!bin && (process.platform !== 'win32' || !process.env.LOCALAPPDATA))) {
    throw new Error('Usage: node repair-goose-shim.mjs [goose-bin-directory] [saved-shim.exe]');
  }
  console.log(repair(bin ?? join(process.env.LOCALAPPDATA, 'Programs', 'Goose', 'resources', 'bin'),
    source ?? join(homedir(), '.dotpals', 'integrations', 'goose-sh-shim', 'sh.exe')));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
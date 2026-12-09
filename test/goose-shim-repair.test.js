import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../scripts/repair-goose-shim.mjs', import.meta.url));

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'dotpals-goose-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const source = join(dir, 'saved.exe');
  const target = join(dir, 'sh.exe');
  writeFileSync(join(dir, 'goose.exe'), 'goose');
  writeFileSync(source, 'dotpals shim');
  const repair = () => spawnSync(process.execPath, [cli, dir, source], { encoding: 'utf8' });
  return { target, repair };
}

test('restores a shim removed by a Goose update, then leaves it alone', (t) => {
  const { target, repair } = fixture(t);
  const first = repair();
  assert.equal(first.status, 0, first.stderr);
  assert.match(first.stdout, /restored/);
  assert.equal(readFileSync(target, 'utf8'), 'dotpals shim');
  const second = repair();
  assert.equal(second.status, 0, second.stderr);
  assert.match(second.stdout, /already installed/);
  rmSync(target);
  assert.equal(repair().status, 0);
  assert.equal(readFileSync(target, 'utf8'), 'dotpals shim');
});

test('does not replace an existing shell owned by Goose or another tool', (t) => {
  const { target, repair } = fixture(t);
  writeFileSync(target, 'different shell');
  const result = repair();
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /left untouched/);
  assert.equal(readFileSync(target, 'utf8'), 'different shell');
});
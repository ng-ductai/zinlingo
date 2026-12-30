import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { next, infer, render, notes } from '../../scripts/release.mjs';
import { newer } from '../../packages/config/newer.ts';
test('release rules handle numeric ordering, patch, minor and breaking changes', () => {
  assert.equal(next('6.9.1', infer('LINGO-410 feat: reports')), '6.10.0');
  assert.equal(next('6.10.0', infer('fix: typo')), '6.10.1');
  assert.equal(next('6.10.1', infer('feat(api)!: change')), '7.0.0');
  assert.equal(infer('fix: abc\nBREAKING CHANGE: remove old path'), 'major');
  assert.throws(() => next('6.01.0', 'patch'));
  assert.ok(newer('6.10.0', '6.9.0'));
  for (const x of [null, '7.0.0-a', '6.10.0', '6.9.0'])
    assert.equal(newer(x, '6.10.0'), false);
});
test('release metadata matches packages, Helm, public build files and changelog', () => {
  const history = JSON.parse(readFileSync('packages/config/releases.json', 'utf8'));
  for (const [path, expected] of render(history))
    assert.equal(readFileSync(path, 'utf8'), expected, path);
  assert.throws(() => render([history[0], history[0]]));
  assert.match(notes(history[0]), /projects\/LINGO\/versions\/\d+/);
});
test('rollback previews only a known prior successful revision unless explicitly applied', () => {
  const dir = mkdtempSync(join(tmpdir(), 'zinlingo-'));
  try {
    writeFileSync(
      join(dir, 'helm'),
      `#!/bin/sh
if [ "$1" = history ];then
 echo '[{"revision":1,"status":"superseded"},{"revision":2,"status":"failed"},{"revision":3,"status":"deployed"}]'
else echo "$@";fi
`,
      { mode: 0o700 }
    );
    const run = (...args) =>
      execFileSync('sh', ['scripts/rollback.sh', 'test', 'lingo', ...args], {
        encoding: 'utf8',
        env: { ...process.env, PATH: dir + ':' + process.env.PATH },
        stdio: 'pipe',
      });
    assert.match(run('1'), /--dry-run/);
    assert.doesNotMatch(run('1'), /--wait/);
    assert.match(run('1', '--apply'), /--wait/);
    for (const v of ['2', '3', '0', '-1', 'oops']) assert.throws(() => run(v));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

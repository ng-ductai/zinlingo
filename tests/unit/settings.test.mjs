import test from 'node:test';
import assert from 'node:assert/strict';
import { valid, resolveSettings } from '../../packages/settings/index.ts';
test('platform and tenant locks precede personal overrides, including false', () => {
  const p = resolveSettings(
    { values: { ipa: false, theme: 'dark' }, locked: ['ipa'] },
    { values: { ipa: true, rate: 1.25 }, locked: ['rate'] },
    { values: { theme: 'light', ipa: true, rate: 2 }, locked: [] }
  );
  assert.equal(p.effective.ipa, false);
  assert.equal(p.effective.rate, 1.25);
  assert.equal(p.effective.theme, 'light');
  assert.equal(resolveSettings().effective.rate, 0.85);
});
test('reject unknown or malformed preference values', () => {
  for (const [k, v] of [
    ['__proto__', 1],
    ['role', 'ADMIN'],
    ['rate', '1'],
    ['rate', 10],
    ['ipa', 0],
  ])
    assert.equal(valid(k, v), false);
});

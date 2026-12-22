import test from 'node:test';
import assert from 'node:assert/strict';
import { quote } from '../../apps/api/src/modules/billing/domain/pricing.ts';
const plan = { monthly: 99000, yearly: 899000, active: true };
test('quote uses server prices in VND', () => {
  assert.deepEqual(quote(plan, 1), { months: 1, amount: 99000, currency: 'VND' });
  assert.equal(quote(plan, 12).amount, 899000);
});
test('unsupported duration, inactive and unsafe prices fail closed', () => {
  for (const months of [0, 2, 6, -1]) assert.throws(() => quote(plan, months));
  for (const monthly of [0, 0.01, Infinity, NaN, -1])
    assert.throws(() => quote({ ...plan, monthly }, 1));
  assert.throws(() => quote({ ...plan, active: false }, 1));
});

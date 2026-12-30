import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enabled, plans } from '../../packages/contracts/controls.ts';
test('context card rollout uses exact plans and denies unknown codes', () => {
  for (const plan of plans) {
    assert.equal(enabled(plans, plan), true);
    assert.equal(enabled([], plan), false);
    assert.equal(enabled(['premium', 'pro'], plan), plan !== 'free');
  }
  assert.equal(enabled(['unknown'], 'unknown'), false);
});

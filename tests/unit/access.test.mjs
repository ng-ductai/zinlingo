import { test } from 'node:test';
import assert from 'node:assert/strict';
import { editable } from '../../packages/contracts/access.ts';
test('branch grants deny unknown roles, peer edits and elevation', () => {
  for (const actor of ['TEACHER', 'STUDENT', 'unknown'])
    assert.equal(editable(actor, null, 'STUDENT'), false);
  for (const role of ['ADMIN', 'BRANCH_MANAGER', 'other']) {
    assert.equal(editable('BRANCH_MANAGER', role, null), false);
    assert.equal(editable('BRANCH_MANAGER', 'STUDENT', role), false);
  }
  assert.equal(editable('ADMIN', null, 'ADMIN'), false);
  assert.equal(editable('ADMIN', null, 'BRANCH_MANAGER'), true);
  assert.equal(editable('BRANCH_MANAGER', 'TEACHER', null), true);
});

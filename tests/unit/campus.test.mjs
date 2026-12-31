import test from 'node:test';
import assert from 'node:assert/strict';
import { resourceKey, verifyJob } from '../../packages/utils/campus.ts';
const a = { organizationId: 'one', branchId: 'north' };
test('Campus isolates cache, files and work across tenants and branches', () => {
  for (const kind of ['file','cache','job']) {
    const key = resourceKey(a,kind,'42');
    assert.notEqual(key, resourceKey({...a, organizationId:'two'},kind,'42'));
    assert.notEqual(key, resourceKey({...a, branchId:'south'},kind,'42'));
    assert.throws(()=>resourceKey(a,kind,'../42'));
  }
  const key = resourceKey(a,'job','42');
  verifyJob(a,'42',key);
  assert.throws(()=>verifyJob({...a, organizationId:'two'},'42',key));
});

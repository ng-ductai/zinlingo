import { test } from 'node:test';
import assert from 'node:assert/strict';
import { summarize } from '../../packages/contracts/analytics.ts';
const now = Date.UTC(2026, 11, 30);
test('no tasks means no participation alert or zero score', () => {
  const r = summarize({ work: [], roster: [{ username: 'a', results: [] }] }, now);
  assert.equal(r.average, null);
  assert.equal(r.students[0].flag, 'ok');
  assert.equal(r.total, 0);
});
test('report uses active editions, distinguishes zero from missing and respects seven days', () => {
  const result = (editionId, score, delta = 0) => ({
    editionId,
    score,
    submittedAt: new Date(now - 7 * 86400000 + delta).toISOString(),
  });
  const roster = [
    [],
    [result('a', 0)],
    [result('a', 3, 1)],
    [result('a', 1), result('b', 2), result('old', 3)],
  ].map((results, i) => ({ username: String(i), results }));
  const r = summarize({ roster, work: [{ editionId: 'a' }, { editionId: 'b' }] }, now);
  assert.deepEqual(
    r.students.map((s) => s.flag),
    ['none', 'stale', 'ok', 'ok']
  );
  assert.equal(r.total, 8);
  assert.equal(r.submitted, 4);
  assert.equal(r.average, 1.5);
  assert.deepEqual(r.distribution, [1, 1, 1, 1]);
});

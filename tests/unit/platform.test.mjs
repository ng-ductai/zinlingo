import test from 'node:test';
import assert from 'node:assert/strict';
import { completion, retryDelay } from '../../packages/messaging/index.ts';
import { sameSubmission } from '../../apps/api/src/modules/learning/application/record.port.ts';
import { api } from '../../packages/api-client/index.ts';
test('contracts reject unknown modes and are versioned', () => {
  assert.equal(
    completion('1', '2026-01-01', 'quiz').kind,
    'learning.completed.v1'
  );
  assert.throws(() => completion('1', '2026-01-01', 'broken'));
  assert.equal(retryDelay(1), 1000);
  assert.equal(retryDelay(1000), 30000);
});
test('idempotency requires identical learning payload', () => {
  const a = { wordId: 'abc', mode: 'review', rating: 1, seconds: 7 };
  assert.ok(sameSubmission({ ...a, correct: null }, a));
  for (const change of [
    { wordId: 'def' },
    { mode: 'quiz' },
    { seconds: 8 },
    { rating: 2 },
    { correct: false },
  ])
    assert.ok(!sameSubmission({ ...a, ...change }, a));
});
test('a network retry reuses the same idempotency key', async (t) => {
  const calls = [];
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    calls.push({ url, key: init.headers['Idempotency-Key'] });
    if (calls.length === 1) throw Error('lost response');
    return Response.json({ ok: true });
  });
  await api('results', {});
  await api('results', {});
  assert.equal(calls[0].url, '/api/v1/results');
  assert.ok(calls[0].key);
  assert.equal(calls[0].key, calls[1].key);
  assert.notEqual(calls[1].key, calls[2].key);
});

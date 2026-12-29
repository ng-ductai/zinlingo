import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validOrder,
  progress,
} from '../../apps/api/src/modules/academy/course-policy.ts';
const lesson = (key, ...requires) => ({ key, requires });
const chapter = (...lessons) => ({ title: 'A1', lessons });
test('course rejects cycles, unknown prerequisites and duplicate lesson keys', () => {
  assert.equal(validOrder([chapter(lesson('a', 'b'), lesson('b', 'a'))]), false);
  assert.equal(validOrder([chapter(lesson('a', 'b'))]), false);
  assert.equal(validOrder([chapter(lesson('a')), chapter(lesson('a'))]), false);
  assert.equal(validOrder([chapter(lesson('b', 'a')), chapter(lesson('a'))]), true);
});
test('course counts completions once, permits exemptions without granting credit', () => {
  const c = [chapter(lesson('a'), lesson('b', 'a'))];
  assert.deepEqual(progress(c, [], []).locked, ['b']);
  assert.deepEqual(progress(c, [], ['b']), { completed: [], locked: [], total: 2 });
  assert.deepEqual(progress(c, ['a', 'a', 'other'], []), {
    completed: ['a'],
    locked: [],
    total: 2,
  });
  assert.deepEqual(progress([], [], []), { total: 0, completed: [], locked: [] });
});

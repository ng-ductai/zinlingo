import test from 'node:test';
import assert from 'node:assert/strict';
import { align } from '../../apps/api/src/modules/academy/align.ts';
import { tokens } from '../../packages/contracts/dictation.ts';
const kinds = (s, a) => align(tokens(s), tokens(a)).corrections.map((x) => x.kind);
test('omission and insertion do not shift following matches', () => {
  assert.deepEqual(kinds('we will meet on Saturday', 'we meet on Saturday'), [
    'match',
    'missing',
    'match',
    'match',
    'match',
  ]);
  assert.deepEqual(kinds('I like milk', 'I really like tea'), [
    'match',
    'extra',
    'match',
    'replace',
  ]);
});
test('repeated token retains both neighbours', () => {
  assert.deepEqual(kinds('I had had breakfast', 'I had breakfast'), [
    'match',
    'missing',
    'match',
    'match',
  ]);
});
test('apostrophes, punctuation, empty and surplus input', () => {
  assert.equal(align(tokens('It’s fine!'), tokens("IT'S fine")).accuracy, 100);
  assert.equal(align(['a'], []).accuracy, 0);
  assert.deepEqual(kinds('A', 'x y A'), ['extra', 'extra', 'match']);
});
import { gloss } from '../../packages/i18n/english-glosses.ts';
import { dictation } from '../../packages/i18n/dictation.ts';
test('unknown words fall back safely and locale keys agree', () => {
  assert.equal(gloss('Zinlingo', 'Welcome to Zinlingo'), undefined);
  assert.equal(gloss('constructor', 'constructor'), undefined);
  assert.deepEqual(Object.keys(dictation.vi), Object.keys(dictation.en));
  assert.equal(dictation.vi.pos.length, dictation.en.pos.length);
});

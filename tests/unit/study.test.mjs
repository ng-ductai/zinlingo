import test from 'node:test';
import assert from 'node:assert/strict';
import {
  schedule,
  dayKey,
  normalize,
  shuffle,
} from '../../packages/utils/study.ts';
import { vi, en } from '../../packages/i18n/index.ts';
import { readFileSync } from 'node:fs';
const words = JSON.parse(
  readFileSync(
    new URL('../../packages/database/words.json', import.meta.url),
    'utf8'
  )
);
test('four grades and boundaries', () => {
  assert.deepEqual(
    [0, 1, 2, 3].map((n) => schedule(0, n, 0).days),
    [0, 1, 3, 7]
  );
  assert.equal(Date.parse(schedule(5, 0, 0).due), 600000);
  assert.equal(schedule(6, 2).days, 12);
  assert.equal(schedule(1000, 2).days, 365);
  assert.equal(schedule(1000, 3).days, 730);
  assert.throws(() => schedule(0, -1), RangeError);
});
test('local learning date rolls at midnight in Vietnam', () => {
  const when = Date.parse('2026-12-31T17:00:00Z');
  assert.equal(dayKey(0, when - 1), '2026-12-31');
  assert.equal(dayKey(0, when), '2027-01-01');
  assert.equal(dayKey(1, when), '2026-12-31');
});
test('matching ignores punctuation, case and spaces', () => {
  assert.equal(normalize('   LET’S   go!'), normalize("Let's go."));
  assert.notEqual(normalize('cat'), normalize('cut'));
});
test('shuffle preserves the bank', () => {
  const list = [1, 2, 3, 4, 5],
    result = shuffle(list);
  assert.notEqual(list, result);
  assert.deepEqual(result.sort(), list);
});
test('40 distinct words and topic metadata', () => {
  assert.equal(words.length, 40);
  assert.equal(new Set(words.map((w) => w.en)).size, 40);
  for (let n = 0; n < 4; n++)
    assert.equal(words.filter((w) => w.topic === n).length, 10);
  for (const word of words)
    assert.ok(word.vi && word.ipa && word.example.includes(' '));
});
test('Vietnamese and English messages match', () => {
  assert.deepEqual(Object.keys(vi).sort(), Object.keys(en).sort());
  for (const key in vi) assert.ok(vi[key] && en[key]);
});

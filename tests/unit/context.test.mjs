import test from 'node:test';
import assert from 'node:assert/strict';
import { gloss } from '../../packages/i18n/english-glosses.ts';
import { prompt } from '../../packages/contracts/context.ts';

test('bank is resolved from the original sentence or left ambiguous', () => {
  assert.equal(gloss('Bank', 'I went to the bank to deposit money.')[2], 'ngân hàng');
  assert.equal(gloss('bank', 'We sat on the river bank.')[2], 'bờ sông');
  assert.equal(gloss('bank', 'The bank. '), undefined);
});
test('neither front includes examples or the reverse side', () => {
  const card = { en: 'bank', vi: 'bờ sông', example: 'river bank' };
  assert.equal(prompt(card, false), 'bank');
  assert.equal(prompt(card, true), 'bờ sông');
});

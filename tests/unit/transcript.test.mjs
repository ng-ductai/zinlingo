import test from 'node:test';
import assert from 'node:assert/strict';
import { transcript, canExport } from '../../packages/utils/transcript.ts';

const first = { ms: 0, speaker: 'An & B', en: '<Go>\r\n\n--> now', vi: 'Đi thôi!' };
const last = { ms: 3612015, speaker: '', en: 'Yes.', vi: 'Vâng.' };

test('VTT escapes markup, flattens embedded cues and closes the last cue', () => {
  assert.equal(transcript([first, last], 'vtt', true), `WEBVTT

00:00:00.000 --> 01:00:12.015
An &amp; B: &lt;Go&gt; --&gt; now
Đi thôi!

01:00:12.015 --> 01:00:16.015
Yes.
Vâng.
`);
});

test('single-line episode preserves plain text and respects translation visibility', () => {
  const plain = '[00:00:00.000 – 00:00:04.000] An & B: <Go> --> now\n';
  assert.equal(transcript([first], 'txt', false), plain);
  assert.equal(transcript([first], 'txt', true), plain + 'Đi thôi!\n');
  assert.doesNotMatch(transcript([first], 'vtt', false), /Đi thôi/);
});

test('unfinished drafts and invalid timestamps cannot be exported', () => {
  for (const rows of [[], [last], [first, first], [first, last, first],
    [{ ...first, en: ' ' }], [first, { ...last, ms: 86396000 }]]) {
    assert.equal(canExport(rows), false);
    assert.throws(() => transcript(rows, 'txt', true), RangeError);
  }
});

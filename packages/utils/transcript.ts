import type { Segment } from '../contracts/studio';

type Format = 'txt' | 'vtt';
const line = (s: string) => s.replace(/\s+/g, ' ').trim();
const stamp = (ms: number) => new Date(ms).toISOString().slice(11, 23);

export function canExport(rows: Segment[]) {
  return rows.length > 0 && rows.every(({ ms, en, vi }, i) =>
    Number.isInteger(ms) && ms <= 86395999 &&
    (i === 0 ? ms === 0 : ms > rows[i - 1].ms) &&
    line(en) !== '' && line(vi) !== ''
  );
}

function dialogue(row: Segment, bilingual: boolean) {
  const speaker = line(row.speaker);
  const english = (speaker ? speaker + ': ' : '') + line(row.en);
  return bilingual ? english + '\n' + line(row.vi) : english;
}

export function transcript(rows: Segment[], format: Format, bilingual: boolean) {
  if (!canExport(rows)) throw new RangeError('Invalid transcript');
  const cues = rows.map((row, i) => {
    const start = stamp(row.ms);
    const end = stamp(rows[i + 1]?.ms ?? row.ms + 4000);
    const text = dialogue(row, bilingual);
    if (format === 'txt') return '[' + start + ' – ' + end + '] ' + text;
    const safe = text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    return start + ' --> ' + end + '\n' + safe;
  });
  return (format === 'vtt' ? 'WEBVTT\n\n' : '') + cues.join('\n\n') + '\n';
}

export function downloadTranscript(key: string, rows: Segment[], format: Format, bilingual: boolean) {
  const type = format === 'vtt' ? 'text/vtt' : 'text/plain';
  const file = new Blob([transcript(rows, format, bilingual)], { type: type + ';charset=utf-8' });
  const a = document.createElement('a');
  const url = URL.createObjectURL(file);
  a.href = url;
  a.download = (key.replace(/[^a-zA-Z0-9_-]/g, '_') || 'transcript') + '.' + format;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

import type { Correction, Grade } from '../../../../../packages/contracts/dictation';
// Minimum word edit distance. Backtrack exact matches before substitutions.
export function align(reference: string[], answer: string[]): Grade {
  let i = reference.length,
    j = answer.length;
  const same = (a: number, b: number) =>
    reference[a - 1].toLowerCase() === answer[b - 1].toLowerCase();
  const d = Array.from({ length: i + 1 }, (_, a) =>
    Array.from({ length: j + 1 }, (_, b) => a + b)
  );
  for (let a = 1; a <= i; a++)
    for (let b = 1; b <= j; b++)
      d[a][b] = same(a, b)
        ? d[a - 1][b - 1]
        : 1 + Math.min(d[a - 1][b], d[a][b - 1], d[a - 1][b - 1]);
  const accuracy = Math.round(100 * (1 - d[i][j] / Math.max(i, j, 1)));
  const corrections: Correction[] = [];
  while (i || j) {
    if (i && j && same(i, j))
      corrections.push({ kind: 'match', expected: reference[--i], typed: answer[--j] });
    else if (i && j && d[i][j] === 1 + d[i - 1][j - 1])
      corrections.push({ kind: 'replace', expected: reference[--i], typed: answer[--j] });
    else if (i && d[i][j] === 1 + d[i - 1][j])
      corrections.push({ kind: 'missing', expected: reference[--i], typed: '' });
    else corrections.push({ kind: 'extra', expected: '', typed: answer[--j] });
  }
  return { accuracy, corrections: corrections.reverse() };
}

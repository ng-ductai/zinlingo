export type Correction = {
  kind: 'match' | 'missing' | 'extra' | 'replace';
  expected: string;
  typed: string;
};
export type Grade = { accuracy: number; corrections: Correction[] };
export function tokens(text: string) {
  return (
    text
      .normalize('NFC')
      .replace(/[’‘]/g, "'")
      .match(/[\p{L}\p{N}]+(?:'[\p{L}\p{N}]+)*/gu) ?? []
  );
}

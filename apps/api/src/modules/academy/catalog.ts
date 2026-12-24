import { levels } from '../../../../../packages/contracts/academy';
const questions = [
  ['He _ a dog.', 'has', 'have', 'having'],
  ['She _ here yesterday.', 'came', 'comes', 'coming'],
  ['I have known him _ 2019.', 'since', 'for', 'from'],
  ['If I were you, I _ wait.', 'would', 'will', 'am'],
  ['Never _ such a storm before.', 'had I seen', 'I had seen', 'I saw'],
  ['The claim is _ to misinterpretation.', 'susceptible', 'inclined', 'liable of'],
];
export const test = questions.map(([gap, ...choices], i) => ({
  gap,
  words: [...choices.slice(i % 3), ...choices.slice(0, i % 3)],
}));
export function place(input: string[]) {
  const score = input.filter((a, i) => a === questions[i][1]).length;
  return { score, level: levels[Math.max(0, score - 1)] };
}
export const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/[.,!?"“”]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

import { levels } from '../../../../../packages/contracts/academy';
const rows = [
  [
    'Greetings',
    'Chào hỏi',
    'nice to meet you',
    'rất vui được gặp bạn',
    'It _ nice to meet you.',
    'is',
    'are',
    'Good morning, Anna.',
  ],
  [
    'Family',
    'Gia đình',
    'my sister',
    'chị hoặc em gái của tôi',
    'My sister _ at home.',
    'is',
    'am',
    'My brother is ten.',
  ],
  [
    'Breakfast',
    'Bữa sáng',
    'a cup of tea',
    'một tách trà',
    'I _ tea every morning.',
    'drink',
    'drinks',
    'I like bread and milk.',
  ],
  [
    'At the market',
    'Ở chợ',
    'how much',
    'bao nhiêu tiền',
    'How much _ these apples?',
    'are',
    'is',
    'Can I have two apples?',
  ],
  [
    'Directions',
    'Hỏi đường',
    'turn left',
    'rẽ trái',
    'Turn left _ the bank.',
    'at',
    'to',
    'The station is near the park.',
  ],
  [
    'Weekend plans',
    'Kế hoạch cuối tuần',
    'go hiking',
    'đi bộ đường dài',
    'We are going _ visit a lake.',
    'to',
    'for',
    'We will meet on Saturday.',
  ],
  [
    'A missed train',
    'Chuyến tàu lỡ',
    'miss the train',
    'lỡ chuyến tàu',
    'I missed the train because I _ late.',
    'was',
    'am',
    'I had to wait for another train.',
  ],
  [
    'New habits',
    'Thói quen mới',
    'cut down on',
    'cắt giảm',
    'I have lived here _ May.',
    'since',
    'for',
    'I have started walking to work.',
  ],
  [
    'Making plans',
    'Hẹn gặp',
    'look forward to',
    'mong chờ',
    'I look forward to _ you.',
    'seeing',
    'see',
    'Let me know if the date changes.',
  ],
  [
    'Debate',
    'Tranh luận',
    'on balance',
    'xét tổng thể',
    '_ the cost, we agreed to proceed.',
    'Despite',
    'Although',
    'On balance, the benefits outweigh the risks.',
  ],
  [
    'Negotiation',
    'Đàm phán',
    'meet halfway',
    'thỏa hiệp',
    'If we lowered the price, sales _ rise.',
    'would',
    'will',
    'We could meet halfway on the delivery date.',
  ],
  [
    'A project update',
    'Cập nhật dự án',
    'fall behind',
    'chậm tiến độ',
    'The deadline was _ by a week.',
    'extended',
    'extending',
    'The team has fallen behind schedule.',
  ],
  [
    'Research',
    'Nghiên cứu',
    'cast doubt on',
    'khiến người ta nghi ngờ',
    'The evidence suggests that the claim _ flawed.',
    'is',
    'are',
    'The results cast doubt on the original hypothesis.',
  ],
  [
    'Nuance',
    'Sắc thái',
    'to some extent',
    'ở một mức độ nào đó',
    'Rarely _ we seen such progress.',
    'have',
    'has',
    'The distinction is subtle yet significant.',
  ],
  [
    'Public policy',
    'Chính sách công',
    'in light of',
    'xét đến',
    'Had we known, we _ have acted earlier.',
    'would',
    'will',
    'The policy was revised in light of new evidence.',
  ],
  [
    'Critical reading',
    'Đọc phản biện',
    'take issue with',
    'phản đối',
    'Not until later _ the bias emerge.',
    'did',
    'was',
    'I take issue with the premise of the argument.',
  ],
  [
    'Rhetoric',
    'Tu từ',
    'a double-edged sword',
    'con dao hai lưỡi',
    'So compelling _ the speech that nobody objected.',
    'was',
    'did',
    'The apparent simplicity belies a deeper tension.',
  ],
  [
    'Diplomacy',
    'Ngoại giao',
    'a moot point',
    'một vấn đề còn tranh cãi',
    'Were it not for mediation, talks _ collapse.',
    'would',
    'have',
    'The agreement hinges on a carefully worded proviso.',
  ],
];
const order = (a: string, b: string, i: number) => (i % 2 ? [b, a] : [a, b]);
export const lessons = rows.map(
  ([title, vi, phrase, meaning, gap, right, wrong, audio], i) => {
    const level = levels[Math.floor(i / 3)];
    return {
      id: level + '-' + ((i % 3) + 1),
      level,
      title,
      vi,
      phrase,
      options: order(meaning, rows[(i + 1) % rows.length][3], i),
      gap,
      words: order(right, wrong, i + 1),
      audio,
    };
  }
);
export const expected = (i: number) => [rows[i][3], rows[i][5], rows[i][7]];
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

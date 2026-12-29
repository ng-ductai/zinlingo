export const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type Learner = { name: string; level: string; goal: string; minutes: number };
export type Lesson = {
  edition?: string;
  segments?: import('./studio').Segment[];
  id: string;
  level: string;
  title: string;
  vi: string;
  phrase: string;
  options: string[];
  gap: string;
  words: string[];
  audio: string;
};
export type Question = { gap: string; words: string[] };
export type Catalog = { lessons: Lesson[]; test: Question[] };
export type Mark = { answer: string; correct: boolean; expected: string };
export type Run = {
  courseId?: string | null;
  snapshot?: Lesson;
  id: string;
  lesson: string;
  steps: number;
  score: number;
  updatedAt: string;
  answers: Mark[];
};
export type RecordBook = { profile: Learner | null; runs: Run[] };

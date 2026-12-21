export type Word = {
  id: string;
  en: string;
  ipa: string;
  vi: string;
  example: string;
  topic: number;
  active: boolean;
};
export type Card = {
  wordId: string;
  saved: boolean;
  due: string | null;
  days: number;
};
export type Day = { day: string; count: number; seconds: number };
export type Profile = {
  username: string;
  role: 'ADMIN' | 'STUDENT';
  cards: Card[];
  days: Day[];
};
export type Mode = 'review' | 'quiz' | 'dictation' | 'speak';
export type Result = {
  wordId: string;
  mode: Mode;
  seconds: number;
  rating?: number;
  correct?: boolean;
};

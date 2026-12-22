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
  profileData?: { minutes: number } | null;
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
export type Plan = {
  code: string;
  title: string;
  monthly: number;
  yearly: number;
  reviewLimit: number | null;
  speakLimit: number | null;
  credits: number;
};
export type Catalog = { plans: Plan[]; sandbox: boolean };
export type Purchase = {
  id: string;
  amount: number;
  currency: string;
  months: number;
  planCode: string;
  state: 'PAID' | 'PENDING' | 'REFUNDED' | 'FAILED';
  createdAt: string;
};
export type Membership = {
  code: string;
  endsAt: string | null;
  credits: number;
  usage: { feature: string; used: number }[];
  orders: Purchase[];
};

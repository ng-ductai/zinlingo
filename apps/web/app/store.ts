import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { dayKey, schedule } from '../../../packages/utils/study';
import type { Profile, Result, Card } from '../../../packages/types';
type Settings = {
  language: 'vi' | 'en';
  voice: string;
  ipa: boolean;
  theme: string;
  interval: number;
};
type State = {
  prefs: Settings;
  guest: Profile;
  seen: Record<string, string[]>;
  change: (p: Partial<Settings>) => void;
  record: (r: Result) => void;
  save: (id: string, saved: boolean) => void;
};
const blank = (wordId: string): Card => ({
  wordId,
  saved: false,
  days: 0,
  due: null,
});
export const useStudy = create<State>()(
  persist(
    (set) => ({
      prefs: {
        language: 'vi',
        voice: 'en-US',
        ipa: true,
        theme: 'system',
        interval: 60,
      },
      change: (p) => set((s) => ({ prefs: { ...s.prefs, ...p } })),
      guest: { username: '', role: 'STUDENT', days: [], cards: [] },
      seen: {},
      save: (id, saved) =>
        set(({ guest }) => {
          const card = guest.cards.find((c) => c.wordId === id) || blank(id);
          return {
            guest: {
              ...guest,
              cards: [
                ...guest.cards.filter((c) => c !== card),
                { ...card, saved },
              ],
            },
          };
        }),
      record: (r) =>
        set(({ guest, seen }) => {
          const day = dayKey();
          const ids = Array.from(new Set([...(seen[day] || []), r.wordId]));
          const seconds =
            (guest.days.find((d) => d.day === day)?.seconds || 0) + r.seconds;
          const old =
            guest.cards.find((c) => c.wordId === r.wordId) || blank(r.wordId);
          const cards =
            r.rating === undefined
              ? guest.cards
              : [
                  ...guest.cards.filter((c) => c !== old),
                  { ...old, ...schedule(old.days, r.rating) },
                ];
          return {
            guest: {
              ...guest,
              cards,
              days: [
                { day, count: ids.length, seconds },
                ...guest.days.filter((d) => d.day !== day),
              ],
            },
            seen: { ...seen, [day]: ids },
          };
        }),
    }),
    { name: 'lingo-v2' }
  )
);

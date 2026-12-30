export type ContextCard = {
  id: string;
  en: string;
  vi: string;
  example: string;
  due: string;
  revision: number;
};
export type Deck = { cards: ContextCard[]; next: string | null };
export function prompt(card: Pick<ContextCard, 'en' | 'vi'>, reverse: boolean) {
  return reverse ? card.vi : card.en;
}

export const plans = ['free', 'premium', 'pro'] as const;
export type Plan = (typeof plans)[number];
export type PublicConfig = {
  media: boolean;
  dictation: boolean;
  vi: string;
  en: string;
  support: string;
};
export type Controls = PublicConfig & { cards: Plan[]; version: number };
export type AuditEntry = {
  id: number;
  actorId: string;
  action: string;
  createdAt: string;
  before: Record<string, unknown>;
  after: Record<string, unknown>;
};
export function enabled(allowed: readonly string[], plan: string) {
  return plans.some((code) => code === plan && allowed.includes(code));
}

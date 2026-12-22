export function quote(
  plan: { monthly: number; yearly: number; active: boolean },
  months: number
) {
  if (!plan.active || ![1, 12].includes(months)) throw new RangeError('Unavailable plan');
  const amount = months === 1 ? plan.monthly : plan.yearly;
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new RangeError('Invalid price');
  return { amount, currency: 'VND', months };
}
export type Decision = {
  state: 'PAID' | 'FAILED' | 'REFUNDED';
  amount: number;
  currency: 'VND';
};
export abstract class PaymentProvider {
  abstract readonly enabled: boolean;
  abstract readonly code: string;
  abstract settle(id: string, actor: string, decision: Decision): Promise<string>;
}

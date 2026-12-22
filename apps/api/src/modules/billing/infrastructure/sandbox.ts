import { Injectable } from '@nestjs/common';
import { Repository } from '../../../infrastructure/repository';
import { PaymentProvider, type Decision } from '../domain/pricing';
@Injectable()
export class SandboxProvider extends PaymentProvider {
  readonly code = 'sandbox';
  readonly enabled = process.env.BILLING_MODE === 'sandbox';
  constructor(private db: Repository) {
    super();
  }
  async settle(id: string, actor: string, d: Decision) {
    if (!this.enabled) return 'DENIED';
    const rows = await this.db.$queryRaw<
      { status: string }[]
    >`SELECT lingo_settle(${id},${d.state}::"OrderState",${actor},${d.amount}::int,${d.currency}) AS status`;
    return rows[0].status;
  }
}

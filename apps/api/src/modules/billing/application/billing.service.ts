import {
  Injectable,
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { z } from 'zod';
import { Repository } from '../../../infrastructure/repository';
import { PaymentProvider, quote } from '../domain/pricing';
import { dayKey } from '../../../../../../packages/utils/study';
const selection = z
  .object({
    planCode: z.enum(['premium', 'pro']),
    months: z.union([z.literal(1), z.literal(12)]),
  })
  .strict();
const limits = z
  .object({
    reviewLimit: z.number().int().min(0).max(100000).nullable(),
    speakLimit: z.number().int().min(0).max(100000).nullable(),
  })
  .strict();
@Injectable()
export class BillingService {
  constructor(private db: Repository, private provider: PaymentProvider) {}
  async catalog() {
    return {
      sandbox: this.provider.enabled,
      plans: await this.db.plan.findMany({
        where: { active: true },
        orderBy: { monthly: 'asc' },
      }),
    };
  }
  async account(userId: string) {
    const now = new Date();
    const [current, usage, orders] = await Promise.all([
      this.db.subscription.findFirst({
        where: { userId, startsAt: { lte: now }, endsAt: { gt: now }, revokedAt: null },
        orderBy: { endsAt: 'desc' },
      }),
      this.db.usageCounter.findMany({ where: { userId, day: dayKey() } }),
      this.db.purchase.findMany({
        where: { userId },
        orderBy: { createdAt: 'desc' },
        take: 20,
      }),
    ]);
    const credits = current
      ? (
          await this.db.creditEntry.aggregate({
            where: { purchaseId: current.purchaseId },
            _sum: { delta: true },
          })
        )._sum.delta
      : 0;
    return {
      code: current?.planCode || 'free',
      endsAt: current?.endsAt || null,
      credits: credits || 0,
      usage,
      orders,
    };
  }
  async order(userId: string, key: unknown, body: unknown) {
    if (!this.provider.enabled) throw new ForbiddenException();
    const requestId = z.string().uuid().parse(key);
    const { planCode, months } = selection.parse(body);
    return this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "User" WHERE id=${userId} FOR UPDATE`;
      const old = await tx.purchase.findUnique({
        where: { userId_requestId: { userId, requestId } },
      });
      if (old) {
        if (old.planCode !== planCode || old.months !== months)
          throw new ConflictException();
        return old;
      }
      const plan = await tx.plan.findUnique({ where: { code: planCode } });
      if (!plan?.active) throw new NotFoundException();
      if (
        await tx.subscription.findFirst({
          where: { userId, revokedAt: null, endsAt: { gt: new Date() } },
        })
      )
        throw new ConflictException('ACTIVE');
      const pending = await tx.purchase.findFirst({
        where: {
          userId,
          planCode,
          months,
          state: 'PENDING',
          provider: this.provider.code,
          createdAt: { gt: new Date(Date.now() - 1800000) },
        },
      });
      if (pending) return pending;
      return tx.purchase.create({
        data: {
          userId,
          requestId,
          planCode,
          provider: this.provider.code,
          ...quote(plan, months),
        },
      });
    });
  }
  async settle(id: string, actor: string, body: unknown) {
    const d = z
      .object({
        state: z.enum(['PAID', 'FAILED', 'REFUNDED']),
        amount: z.number().int().positive().max(2147483647),
        currency: z.literal('VND'),
      })
      .strict()
      .parse(body);
    const result = await this.provider.settle(id, actor, d);
    if (result === 'DENIED') throw new ForbiddenException();
    if (result === 'MISSING') throw new NotFoundException();
    if (!['APPLIED', 'DUPLICATE'].includes(result)) throw new ConflictException(result);
    return { result };
  }
  overview() {
    return this.db.purchase.findMany({
      take: 100,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { username: true } } },
    });
  }
  update(code: string, body: unknown) {
    return this.db.plan.update({
      where: { code: z.enum(['free', 'premium', 'pro']).parse(code) },
      data: limits.parse(body),
    });
  }
}

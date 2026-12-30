import { ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { z } from 'zod';
import { Repository } from '../../infrastructure/repository';
import { plans, enabled } from '../../../../../packages/contracts/controls';

const config = z
  .object({
    media: z.boolean(),
    dictation: z.boolean(),
    cards: z
      .array(z.enum(plans))
      .max(plans.length)
      .refine((a) => new Set(a).size === a.length),
    vi: z.string().trim().max(250),
    en: z.string().trim().max(250),
    support: z.union([z.literal(''), z.string().email().max(160)]),
    version: z.number().int().min(0).max(2147483646),
  })
  .strict();

@Injectable()
export class ControlsService {
  constructor(private db: Repository) {}
  async read() {
    const { id, ...row } = await this.db.runtimeConfig.findUniqueOrThrow({
      where: { id: 1 },
    });
    return row;
  }
  async publicConfig() {
    const { media, dictation, vi, en, support } = await this.read();
    return { media, dictation, vi, en, support };
  }
  async access(userId: string) {
    const now = new Date();
    const [policy, sub] = await Promise.all([
      this.read(),
      this.db.subscription.findFirst({
        where: { userId, startsAt: { lte: now }, endsAt: { gt: now }, revokedAt: null },
        orderBy: { endsAt: 'desc' },
        select: { planCode: true },
      }),
    ]);
    return { cards: enabled(policy.cards, sub?.planCode ?? 'free') };
  }
  async requireFeature(key: 'media' | 'dictation') {
    if (!(await this.read())[key]) throw new ForbiddenException('FEATURE_DISABLED');
  }
  async save(actorId: string, body: unknown) {
    const { version, ...data } = config.parse(body);
    return this.db.$transaction(async (tx) => {
      const { id, ...before } = await tx.runtimeConfig.findUniqueOrThrow({
        where: { id: 1 },
      });
      const after = { ...data, version: version + 1 };
      const result = await tx.runtimeConfig.updateMany({
        where: { id, version },
        data: after,
      });
      if (!result.count) throw new ConflictException();
      await tx.configAudit.create({
        data: { actorId, action: 'controls', before, after },
      });
      return after;
    });
  }
  async history(query: unknown) {
    const { action, before } = z
      .object({
        action: z.enum(['controls', 'settings', 'access']).optional(),
        before: z
          .string()
          .regex(/^[1-9]\d{0,9}$/)
          .transform(Number)
          .pipe(z.number().max(2147483647))
          .optional(),
      })
      .strict()
      .parse(query);
    const items = await this.db.configAudit.findMany({
      where: { action, ...(before ? { id: { lt: before } } : {}) },
      orderBy: { id: 'desc' },
      take: 21,
    });
    return { items: items.slice(0, 20), next: items.length > 20 ? items[19].id : null };
  }
}

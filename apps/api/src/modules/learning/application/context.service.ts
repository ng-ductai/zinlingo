import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { z } from 'zod';
import { Repository } from '../../../infrastructure/repository';
import { FsrsScheduler } from '../infrastructure/fsrs.adapter';
import { tokens } from '../../../../../../packages/contracts/dictation';
import type { Draft } from '../../../../../../packages/contracts/studio';
import { gloss } from '../../../../../../packages/i18n/english-glosses';
import { dayKey } from '../../../../../../packages/utils/study';

const source = z
  .object({
    edition: z.string().min(1).max(80),
    segment: z.number().int().min(0).max(59),
    word: z.string().min(1).max(100),
  })
  .strict();
const review = z
  .object({
    cardId: z.string().uuid(),
    revision: z.number().int().min(0).max(2147483646),
    rating: z.number().int().min(0).max(3),
  })
  .strict();
const fields = {
  id: true,
  en: true,
  vi: true,
  example: true,
  due: true,
  revision: true,
} as const;

@Injectable()
export class ContextService {
  constructor(
    private db: Repository,
    private scheduler: FsrsScheduler
  ) {}
  async add(userId: string, body: unknown) {
    const { edition, segment, word } = source.parse(body);
    const item = await this.db.edition.findFirst({
      where: { id: edition, active: true },
    });
    if (!item) throw new NotFoundException();
    const example = (item.data as Draft).segments[segment]?.en;
    const en =
      example && tokens(example).find((w) => w.toLowerCase() === word.toLowerCase());
    const info = en && gloss(en, example);
    if (!en || !info) throw new BadRequestException();
    const key = { userId, edition, segment, en };
    // A duplicate insert must preserve memory, even for overdue cards.
    await this.db.contextCard.createMany({
      data: [{ ...key, example, vi: info[2] }],
      skipDuplicates: true,
    });
    return this.db.contextCard.findUniqueOrThrow({
      where: { userId_edition_segment_en: key },
      select: fields,
    });
  }
  async deck(userId: string) {
    const now = new Date();
    const cards = await this.db.contextCard.findMany({
      where: { userId, due: { lte: now } },
      orderBy: [{ due: 'asc' }, { id: 'asc' }],
      take: 30,
      select: fields,
    });
    const next = await this.db.contextCard.findFirst({
      where: { userId, due: { gt: now } },
      orderBy: { due: 'asc' },
      select: { due: true },
    });
    return { cards, next: next?.due ?? null };
  }
  async grade(userId: string, body: unknown) {
    const { cardId, revision, rating } = review.parse(body);
    return this.db.$transaction(async (tx) => {
      // Use the same lock order as the existing quota and attempt writes.
      await tx.$queryRaw`SELECT id FROM "User" WHERE id=${userId} FOR UPDATE`;
      const card = await tx.contextCard.findFirst({ where: { id: cardId, userId } });
      if (!card) throw new NotFoundException();
      const previous = await tx.contextReview.findUnique({
        where: { cardId_revision: { cardId, revision } },
      });
      if (previous) {
        if (previous.rating !== rating) throw new ConflictException();
        return { due: previous.due };
      }
      const now = new Date();
      if (card.revision !== revision || card.due > now) throw new ConflictException();
      const [quota] = await tx.$queryRaw<
        { allowed: boolean }[]
      >`SELECT lingo_consume(${userId},${dayKey()},'review') AS allowed`;
      if (!quota.allowed) throw new ForbiddenException('QUOTA');
      const { memory, due } = this.scheduler.review(card.memory, rating, now);
      await tx.contextCard.update({
        where: { id: cardId },
        data: { memory, due, revision: { increment: 1 } },
      });
      await tx.contextReview.create({ data: { cardId, revision, rating, due } });
      return { due };
    });
  }
}

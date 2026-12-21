import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { Repository } from '../data';
import { FsrsScheduler } from '../scheduler';
import { dayKey } from '../../../../packages/utils/study';
import { completion } from '../../../../packages/events';
import type { Result } from '../../../../packages/types';
import { RecordPort, sameSubmission } from './port';
@Injectable()
export class PrismaRecordAdapter implements RecordPort {
  constructor(private db: Repository, private scheduler: FsrsScheduler) {}
  async commit(userId: string, input: Result, requestId?: string) {
    const day = dayKey(),
      { wordId, rating, mode, seconds } = input;
    const key = { userId, wordId };
    return this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM "User" WHERE id=${userId} FOR UPDATE`;
      if (requestId) {
        const prior = await tx.attempt.findUnique({
          where: { userId_requestId: { userId, requestId } },
        });
        if (prior) {
          if (!sameSubmission(prior, input)) throw new ConflictException();
          return false;
        }
      }
      if (!(await tx.word.findFirst({ where: { id: wordId, active: true } })))
        throw new NotFoundException();
      const seen = await tx.attempt.findFirst({
        where: { ...key, day },
        select: { id: true },
      });
      if (rating !== undefined) {
        const old = await tx.card.findUnique({ where: { userId_wordId: key } });
        const next = this.scheduler.review(old?.memory, rating);
        await tx.card.upsert({
          where: { userId_wordId: key },
          create: { ...key, ...next },
          update: next,
        });
      }
      const attempt = await tx.attempt.create({
        data: { userId, day, requestId, ...input },
      });
      const event = completion(attempt.id, day, mode);
      await tx.outbox.create({
        data: { id: event.id, kind: event.kind, payload: { day, mode } },
      });
      await tx.day.upsert({
        where: { userId_day: { userId, day } },
        create: { userId, day, count: 1, seconds },
        update: {
          count: { increment: seen ? 0 : 1 },
          seconds: { increment: seconds },
        },
      });
      return true;
    });
  }
}

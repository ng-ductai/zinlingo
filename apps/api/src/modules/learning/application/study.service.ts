import { NotFoundException } from '@nestjs/common';
import { RecordPort } from './record.port';
import { Injectable } from '@nestjs/common';
import { z } from 'zod';
import { Counter } from 'prom-client';
import { Repository } from '../../../infrastructure/repository';
import { resultSchema } from '../../../../../../packages/validation';

const attempts = new Counter({
  name: 'lingo_attempts_total',
  help: 'Completed exercises',
  labelNames: ['mode'],
});
@Injectable()
export class StudyService {
  constructor(private db: Repository, private port: RecordPort) {}
  async record(userId: string, body: unknown, requestId?: string) {
    const input = resultSchema.parse(body);
    const id = z.string().uuid().optional().parse(requestId);
    if (await this.port.commit(userId, input, id)) attempts.inc({ mode: input.mode });
    return this.db.profile(userId);
  }
  list() {
    return this.db.word.findMany({
      where: { active: true },
      orderBy: [{ topic: 'asc' }, { en: 'asc' }],
    });
  }
  async save(userId: string, wordId: string, body: unknown) {
    const { saved } = z.object({ saved: z.boolean() }).parse(body);
    const key = { userId, wordId };
    if (!(await this.db.word.findUnique({ where: { id: wordId } })))
      throw new NotFoundException();
    await this.db.card.upsert({
      where: { userId_wordId: key },
      create: { ...key, saved },
      update: { saved },
    });
    return this.db.profile(key.userId);
  }
}

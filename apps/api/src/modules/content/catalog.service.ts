import { Injectable, NotFoundException } from '@nestjs/common';
import { z } from 'zod';
import { Repository } from '../../infrastructure/repository';
import { wordSchema } from '../../../../../packages/validation';
@Injectable()
export class CatalogService {
  constructor(private db: Repository) {}
  activity() {
    return this.db.activity.findMany({ orderBy: { day: 'desc' }, take: 120 });
  }
  async overview() {
    const [words, users, total] = await Promise.all([
      this.db.word.findMany({ orderBy: { en: 'asc' } }),
      this.db.user.count(),
      this.db.attempt.count(),
    ]);
    return { words, users, total };
  }
  add(body: unknown) {
    return this.db.word.create({ data: wordSchema.parse(body) });
  }
  edit(id: string, body: unknown) {
    return this.db.word.update({ where: { id }, data: wordSchema.parse(body) });
  }
  async backup() {
    const job = await this.db.jobs.add(
      'export',
      {},
      {
        attempts: 4,
        backoff: { type: 'exponential', delay: 5000 },
        removeOnComplete: 100,
        removeOnFail: 50,
      }
    );
    return { id: job.id };
  }
  async status(id: string) {
    const job = await this.db.jobs.getJob(z.string().regex(/^\d+$/).parse(id));
    if (!job) throw new NotFoundException();
    return { state: await job.getState(), key: job.returnvalue };
  }
}

import { RecordPort } from './learning/port';
import {
  Body,
  Controller,
  Get,
  Injectable,
  NotFoundException,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { z } from 'zod';
import { Counter } from 'prom-client';
import { Repository } from './data';
import { AdminGuard, type Actor } from './auth';
import { wordSchema, resultSchema } from '../../../packages/validation';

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
    if (await this.port.commit(userId, input, id))
      attempts.inc({ mode: input.mode });
    return this.db.profile(userId);
  }
}
@Controller(['api/v1', 'api'])
export class StudyController {
  constructor(private db: Repository, private service: StudyService) {}
  @Get('words') list() {
    return this.db.word.findMany({
      where: { active: true },
      orderBy: [{ topic: 'asc' }, { en: 'asc' }],
    });
  }
  @Post('results') @UseGuards(AuthGuard('jwt')) record(
    @Req() r: Actor,
    @Body() body: unknown
  ) {
    return this.service.record(r.user.id, body, r.get('Idempotency-Key'));
  }
  @Put('saved/:id') @UseGuards(AuthGuard('jwt')) async save(
    @Req() r: Actor,
    @Param('id', ParseUUIDPipe) wordId: string,
    @Body() body: unknown
  ) {
    const { saved } = z.object({ saved: z.boolean() }).parse(body);
    const key = { userId: r.user.id, wordId };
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
@Controller(['api/v1/admin', 'api/admin'])
@UseGuards(AuthGuard('jwt'), AdminGuard)
export class AdminController {
  constructor(private db: Repository) {}
  @Get('activity') activity() {
    return this.db.activity.findMany({ orderBy: { day: 'desc' }, take: 120 });
  }
  @Get('overview') async overview() {
    const [words, users, total] = await Promise.all([
      this.db.word.findMany({ orderBy: { en: 'asc' } }),
      this.db.user.count(),
      this.db.attempt.count(),
    ]);
    return { words, users, total };
  }
  @Post('words') add(@Body() body: unknown) {
    return this.db.word.create({ data: wordSchema.parse(body) });
  }
  @Put('words/:id') edit(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: unknown
  ) {
    return this.db.word.update({ where: { id }, data: wordSchema.parse(body) });
  }
  @Post('export') async backup() {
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
  @Get('export/:id') async status(@Param('id') id: string) {
    const job = await this.db.jobs.getJob(z.string().regex(/^\d+$/).parse(id));
    if (!job) throw new NotFoundException();
    return { state: await job.getState(), key: job.returnvalue };
  }
}

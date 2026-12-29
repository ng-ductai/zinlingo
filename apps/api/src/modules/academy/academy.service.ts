import { align } from './align';
import { tokens } from '../../../../../packages/contracts/dictation';
import { allowStep } from './courses.service';
import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { dayKey } from '../../../../../packages/utils/study';
import { z } from 'zod';
import { Repository } from '../../infrastructure/repository';
import { levels, Mark } from '../../../../../packages/contracts/academy';
import { asLesson } from '../studio/studio.service';
import type { Draft } from '../../../../../packages/contracts/studio';
import { clean, place, test } from './catalog';
@Injectable()
export class AcademyService {
  constructor(private db: Repository) {}
  async list() {
    const rows = await this.db.edition.findMany({
      where: { active: true },
      include: { content: { select: { level: true } } },
      orderBy: { key: 'asc' },
    });
    return rows.map((e) => ({
      ...asLesson(e, e.content.level),
      segments: (e.data as Draft).segments,
    }));
  }
  async grade(body: unknown) {
    const { edition, index, answer } = z
      .object({
        edition: z.string().max(80),
        index: z.number().int().min(0).max(59),
        answer: z.string().max(600),
      })
      .strict()
      .parse(body);
    const item = await this.db.edition.findFirst({
      where: { id: edition, active: true },
    });
    if (!item) throw new ConflictException();
    const sentence = (item.data as Draft).segments[index];
    if (!sentence || !tokens(sentence.en).length) throw new BadRequestException();
    return align(tokens(sentence.en), tokens(answer));
  }
  async book(userId: string) {
    const [profile, runs] = await this.db.$transaction([
      this.db.learnerProfile.findUnique({ where: { userId } }),
      this.db.lessonRun.findMany({
        where: { userId },
        include: { edition: { include: { content: { select: { level: true } } } } },
        orderBy: { updatedAt: 'desc' },
      }),
    ]);
    return {
      profile,
      runs: runs.map(({ edition, ...r }) => ({
        ...r,
        snapshot: asLesson(edition, edition.content.level),
      })),
    };
  }
  profile(userId: string, data: unknown) {
    const fields = z
      .object({
        name: z.string().trim().min(1).max(50),
        goal: z.enum(['daily', 'work', 'exam']),
        minutes: z.number().int().min(5).max(120),
        level: z.enum(levels),
      })
      .strict()
      .parse(data);
    return this.db.learnerProfile.upsert({
      where: { userId },
      create: { userId, ...fields },
      update: fields,
    });
  }
  placement(data: unknown) {
    const input = z.array(z.string().max(60)).length(test.length).parse(data);
    if (input.some((s, i) => !test[i].words.includes(s))) throw new BadRequestException();
    return place(input);
  }
  answer(userId: string, data: unknown) {
    const { courseId, lesson, id, index, answer, seconds, edition } = z
      .object({
        courseId: z.string().uuid().optional(),
        lesson: z.string().max(48),
        edition: z.string().max(80).optional(),
        id: z.string().uuid(),
        seconds: z.number().int().min(0).max(300).default(0),
        index: z.number().int().min(0).max(2),
        answer: z.string().trim().min(1).max(250),
      })
      .strict()
      .parse(data);
    return this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id"=${userId} FOR UPDATE`;
      const old = await tx.lessonRun.findUnique({ where: { id } });
      if (
        old &&
        (old.userId !== userId ||
          old.lesson !== lesson ||
          (old.courseId ?? null) !== (courseId ?? null))
      )
        throw new ConflictException();
      if (courseId) await allowStep(tx, userId, courseId, lesson);
      const answers = (old?.answers ?? []) as Mark[];
      if (answers[index]?.answer === answer) return old;
      if (answers.length !== index) throw new ConflictException();
      const source = await tx.edition.findFirst({
        where: old ? { id: old.editionId } : { key: lesson, active: true },
      });
      if (!source || (edition && source.id !== edition)) throw new ConflictException();
      const d = source.data as Draft;
      if (!clean(answer) || (index < 2 && ![d.options, d.words][index].includes(answer)))
        throw new BadRequestException();
      const target = [d.meaning, d.right, d.segments[0].en][index];
      answers.push({
        answer,
        expected: target,
        correct: clean(answer) === clean(target),
      });
      const change = {
        answers,
        steps: answers.length,
        score: answers.filter((a) => a.correct).length,
      };
      const day = dayKey();
      await tx.day.upsert({
        where: { userId_day: { userId, day } },
        create: { userId, day, count: 0, seconds },
        update: { seconds: { increment: seconds } },
      });
      return old
        ? tx.lessonRun.update({ where: { id }, data: change })
        : tx.lessonRun.create({
            data: { id, userId, courseId, lesson, editionId: source.id, ...change },
          });
    });
  }
}

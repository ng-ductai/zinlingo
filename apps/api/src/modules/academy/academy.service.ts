import { Injectable, BadRequestException, ConflictException } from '@nestjs/common';
import { dayKey } from '../../../../../packages/utils/study';
import { z } from 'zod';
import { Repository } from '../../infrastructure/repository';
import { levels, Mark } from '../../../../../packages/contracts/academy';
import { lessons, expected, clean, place, test } from './catalog';
@Injectable()
export class AcademyService {
  constructor(private db: Repository) {}
  async book(userId: string) {
    const [profile, runs] = await this.db.$transaction([
      this.db.learnerProfile.findUnique({ where: { userId } }),
      this.db.lessonRun.findMany({ where: { userId }, orderBy: { updatedAt: 'desc' } }),
    ]);
    return { profile, runs };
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
    const { lesson, id, index, answer, seconds } = z
      .object({
        lesson: z.string().max(10),
        id: z.string().uuid(),
        seconds: z.number().int().min(0).max(300).default(0),
        index: z.number().int().min(0).max(2),
        answer: z.string().trim().min(1).max(250),
      })
      .strict()
      .parse(data);
    const i = lessons.findIndex((l) => l.id === lesson);
    if (
      i < 0 ||
      !clean(answer) ||
      (index < 2 && ![lessons[i].options, lessons[i].words][index].includes(answer))
    )
      throw new BadRequestException();
    return this.db.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id"=${userId} FOR UPDATE`;
      const old = await tx.lessonRun.findUnique({ where: { id } });
      if (old && (old.userId !== userId || old.lesson !== lesson))
        throw new ConflictException();
      const answers = (old?.answers ?? []) as Mark[];
      if (answers[index]?.answer === answer) return old;
      if (answers.length !== index) throw new ConflictException();
      const target = expected(i)[index];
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
        : tx.lessonRun.create({ data: { id, userId, lesson, ...change } });
    });
  }
}

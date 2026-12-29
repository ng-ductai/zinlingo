import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { Repository } from '../../infrastructure/repository';
import type { Chapter } from '../../../../../packages/contracts/course';
import { validOrder, progress } from './course-policy';

const title = z.string().trim().min(1).max(100);
const key = z.string().min(1).max(48);
const input = z
  .object({
    locale: z
      .string()
      .toLowerCase()
      .regex(/^[a-z]{2,3}(-[a-z]{2})?$/),
    slug: z
      .string()
      .max(64)
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
    title,
    chapters: z
      .array(
        z
          .object({
            title,
            lessons: z
              .array(z.object({ key, requires: z.array(key).max(30) }).strict())
              .max(300),
          })
          .strict()
      )
      .max(60)
      .refine(validOrder),
    id: z.string().uuid().optional(),
    revision: z.number().int().positive().optional(),
  })
  .strict();
export async function allowStep(
  tx: Prisma.TransactionClient,
  userId: string,
  courseId: string,
  lesson: string
) {
  const enrollment = await tx.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });
  if (!enrollment) throw new ForbiddenException();
  const step = (enrollment.chapters as Chapter[])
    .flatMap((c) => c.lessons)
    .find((s) => s.key === lesson);
  if (!step) throw new ForbiddenException();
  if (enrollment.exemptions.includes(lesson)) return;
  const runs = await tx.lessonRun.findMany({
    where: { userId, courseId, steps: 3 },
    select: { lesson: true },
  });
  if (!step.requires.every((k) => runs.some((r) => r.lesson === k)))
    throw new ForbiddenException();
}
@Injectable()
export class CoursesService {
  constructor(private db: Repository) {}
  list() {
    return this.db.course.findMany({ orderBy: { title: 'asc' } });
  }
  async save(body: unknown) {
    const { id, revision, ...data } = input.parse(body);
    const keys = data.chapters.flatMap((c) => c.lessons.map((l) => l.key));
    return this.db
      .$transaction(async (tx) => {
        const active = await tx.edition.count({
          where: { active: true, key: { in: keys } },
        });
        if (active !== keys.length) throw new BadRequestException();
        if (!id && !revision) return tx.course.create({ data });
        if (!id || !revision) throw new BadRequestException();
        const result = await tx.course.updateMany({
          where: { id, revision, locale: data.locale, slug: data.slug },
          data: { ...data, revision: { increment: 1 } },
        });
        if (!result.count) throw new ConflictException();
        return tx.course.findUniqueOrThrow({ where: { id } });
      })
      .catch((e) => {
        if (e.code === 'P2002') throw new ConflictException();
        throw e;
      });
  }
  async enroll(userId: string, body: unknown) {
    const { courseId, revision } = z
      .object({ courseId: z.string().uuid(), revision: z.number().int().positive() })
      .strict()
      .parse(body);
    return this.db.$transaction(async (tx) => {
      const course = await tx.course.findUnique({ where: { id: courseId } });
      if (!course) throw new NotFoundException();
      if (course.revision !== revision) throw new ConflictException();
      const chapters = course.chapters as Chapter[];
      if (!chapters.some((c) => c.lessons.length)) throw new BadRequestException();
      return tx.enrollment.upsert({
        where: { userId_courseId: { userId, courseId } },
        update: {},
        create: { userId, courseId, revision, chapters },
      });
    });
  }
  async exempt(body: unknown) {
    const { courseId, username, lesson, grant } = z
      .object({
        courseId: z.string().uuid(),
        username: title,
        lesson: key,
        grant: z.boolean(),
      })
      .strict()
      .parse(body);
    return this.db.$transaction(async (tx) => {
      const user = await tx.user.findUnique({ where: { username } });
      if (!user) throw new NotFoundException();
      const where = { userId_courseId: { userId: user.id, courseId } };
      const e = await tx.enrollment.findUnique({ where });
      if (
        !e ||
        !(e.chapters as Chapter[]).some((c) => c.lessons.some((l) => l.key === lesson))
      )
        throw new NotFoundException();
      const exemptions = e.exemptions.filter((k) => k !== lesson);
      if (grant) exemptions.push(lesson);
      const result = await tx.enrollment.updateMany({
        where: { userId: user.id, courseId, exemptions: { equals: e.exemptions } },
        data: { exemptions },
      });
      if (!result.count) throw new ConflictException();
      return { grant };
    });
  }
  async paths(userId: string) {
    const [courses, runs] = await this.db.$transaction([
      this.db.course.findMany({
        include: { enrollments: { where: { userId } } },
        orderBy: { title: 'asc' },
      }),
      this.db.lessonRun.findMany({
        where: { userId, courseId: { not: null }, steps: 3 },
        select: { courseId: true, lesson: true },
      }),
    ]);
    return courses.map(({ enrollments, ...course }) => {
      const e = enrollments[0],
        chapters = (e?.chapters ?? course.chapters) as Chapter[];
      return {
        ...course,
        chapters,
        revision: e?.revision ?? course.revision,
        enrolled: !!e,
        ...progress(
          chapters,
          runs.filter((r) => r.courseId === course.id).map((r) => r.lesson),
          e?.exemptions ?? []
        ),
      };
    });
  }
}

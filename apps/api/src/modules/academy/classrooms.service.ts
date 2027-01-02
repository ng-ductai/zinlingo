import { reserve } from './term-seats';
import type { Prisma } from '@prisma/client';
import { summarize } from '../../../../../packages/contracts/analytics';
import { ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { z } from 'zod';
import type { Actor } from '../identity/auth';
import { Repository } from '../../infrastructure/repository';
import type { Room } from '../../../../../packages/contracts/classrooms';
type Principal = Actor['user'];
const id = z.string().uuid(),
  name = z.string().trim().min(1).max(80);
const command = z.discriminatedUnion('action', [
  z.object({ action: z.literal('create'), branchId: id, name }).strict(),
  z.object({ action: z.literal('teacher'), classroomId: id, username: name }).strict(),
  z
    .object({
      action: z.literal('seat'),
      classroomId: id,
      username: name,
      active: z.boolean(),
    })
    .strict(),
  z.object({ action: z.literal('assign'), classroomId: id, editionId: name }).strict(),
  z.object({ action: z.literal('submit'), classroomId: id, editionId: name }).strict(),
]);
async function lockScope(tx: Prisma.TransactionClient, actor: Principal, c: z.infer<typeof command>) {
  const userId = actor.id;
  const branchId =
    c.action === 'create'
      ? c.branchId
      : (await tx.classroom.findUnique({ where: { id: c.classroomId } }))?.branchId;
  if (!branchId) throw new ForbiddenException();
  // Serialize roster updates with branch role changes, then read current grants.
  const active = await tx.$queryRaw<{ id: string }[]>`SELECT "id" FROM "Branch"
    WHERE "id" = ${branchId} AND NOT "suspended" FOR UPDATE`;
  if (!active.length) throw new ForbiddenException();
  const role =
    actor.role === 'ADMIN'
      ? 'ADMIN'
      : (
          await tx.branchRole.findUnique({
            where: { branchId_userId: { branchId, userId } },
          })
        )?.role;
  return { branchId, role };
}

@Injectable()
export class ClassroomsService {
  constructor(private db: Repository) {}
  async list(actor: Principal): Promise<Room[]> {
    const userId = actor.id;
    return this.db.$transaction(
      async (tx) => {
        const grants = await tx.branchRole.findMany({ where: { userId } });
        const ids = (role: string) =>
          grants.filter((g) => g.role === role).map((g) => g.branchId);
        const rows = await tx.classroom.findMany({
          where: { branch: { suspended: false }, AND: actor.role === 'ADMIN'
              ? {}
              : {
                  OR: [
                    { branchId: { in: ids('BRANCH_MANAGER') } },
                    { branchId: { in: ids('TEACHER') }, teacherId: userId },
                    {
                      branchId: { in: ids('STUDENT') },
                      seats: { some: { userId, ...availableSeat() } },
                    },
                  ],
                } },
          orderBy: { name: 'asc' },
          include: {
            branch: { select: { name: true } },
            teacher: { select: { username: true } },
            homework: { include: { edition: { select: { key: true, active: true } } } },
            seats: {
              where: availableSeat(),
              include: {
                user: { select: { username: true } },
                submissions: { select: { editionId: true, score: true } },
              },
            },
          },
        });
        return rows.map((r) => {
          const student = actor.role !== 'ADMIN' && ids('STUDENT').includes(r.branchId);
          return {
            id: r.id,
            branchId: r.branchId,
            branch: r.branch.name,
            name: r.name,
            syllabus: r.syllabus as Room["syllabus"],
            teacher: r.teacher?.username ?? null,
            student,
            work: r.homework.map((h) => ({
              editionId: h.editionId,
              lesson: h.edition.key,
              active: h.edition.active,
            })),
            roster: r.seats
              .filter((s) => !student || s.userId === userId)
              .map((s) => ({ username: s.user.username, results: s.submissions })),
          };
        });
      },
      { isolationLevel: 'RepeatableRead' }
    );
  }
  async report(actor: Principal, room: string) {
    const classroomId = id.parse(room);
    return this.db.$transaction(
      async (tx) => {
        const membership = (role: string) => ({
          branch: { roles: { some: { userId: actor.id, role } } },
        });
        const row = await tx.classroom.findFirst({
          where: {
            id: classroomId, branch: { suspended: false },
            ...(actor.role === 'ADMIN'
              ? {}
              : {
                  OR: [
                    membership('BRANCH_MANAGER'),
                    { teacherId: actor.id, ...membership('TEACHER') },
                  ],
                }),
          },
          select: {
            name: true,
            branch: { select: { name: true } },
            teacher: { select: { username: true } },
            homework: {
              where: { edition: { active: true } },
              select: { editionId: true, edition: { select: { key: true } } },
            },
            seats: {
              where: availableSeat(),
              select: {
                user: { select: { username: true } },
                submissions: {
                  select: { editionId: true, score: true, submittedAt: true },
                },
              },
            },
          },
        });
        if (!row) throw new ForbiddenException();
        return summarize(
          {
            branch: row.branch.name,
            name: row.name,
            teacher: row.teacher?.username ?? null,
            work: row.homework.map((w) => ({
              editionId: w.editionId,
              lesson: w.edition.key,
            })),
            roster: row.seats.map((s) => ({
              username: s.user.username,
              results: s.submissions.map((r) => ({
                ...r,
                submittedAt: r.submittedAt.toISOString(),
              })),
            })),
          },
          Date.now()
        );
      },
      { isolationLevel: 'RepeatableRead' }
    );
  }
  change(actor: Principal, body: unknown) {
    const c = command.parse(body);
    return this.db.$transaction(async (tx) => {
      const userId = actor.id;
      const { branchId, role } = await lockScope(tx, actor, c);
      const manager = role === 'ADMIN' || role === 'BRANCH_MANAGER';
      if (c.action === 'create') {
        if (!manager) throw new ForbiddenException();
        return tx.classroom.upsert({
          where: { branchId_name: { branchId, name: c.name } },
          create: { branchId, name: c.name },
          update: {},
          select: { id: true },
        });
      }
      const { classroomId } = c;
      if (c.action === 'seat' || c.action === 'teacher') {
        if (!manager) throw new ForbiddenException();
        const target = await tx.branchRole.findFirst({
          where: {
            branchId,
            user: { username: c.username },
            role: c.action === 'seat' ? 'STUDENT' : 'TEACHER',
          },
        });
        if (!target) throw new ForbiddenException();
        if (c.action === 'teacher')
          await tx.classroom.update({
            where: { id: classroomId },
            data: { teacherId: target.userId },
          });
        else {
          const key = { classroomId, userId: target.userId };
          if (c.active) await reserve(tx, classroomId, target.userId, false);
          else await tx.seat.updateMany({ where: key, data: { active: false } });
        }
        return { ok: true };
      }
      const { editionId } = c;
      const key = { classroomId, editionId };
      if (c.action === 'assign') {
        if (
          !manager &&
          !(
            role === 'TEACHER' &&
            (await tx.classroom.count({ where: { id: classroomId, teacherId: userId } }))
          )
        )
          throw new ForbiddenException();
        if (!(await tx.edition.count({ where: { id: editionId, active: true } })))
          throw new ConflictException();
        await tx.homework.upsert({
          where: { classroomId_editionId: key },
          create: key,
          update: {},
        });
        return { ok: true };
      }
      if (
        role !== 'STUDENT' ||
        !(await tx.seat.count({ where: { classroomId, userId, ...availableSeat() } }))
      )
        throw new ForbiddenException();
      if (!(await tx.homework.count({ where: key }))) throw new ConflictException();
      const run = await tx.lessonRun.findFirst({
        where: { userId, editionId, steps: 3 },
        orderBy: { score: 'desc' },
        select: { score: true },
      });
      if (!run) throw new ConflictException();
      await tx.submission.upsert({
        where: { classroomId_userId_editionId: { ...key, userId } },
        create: { ...key, userId, score: run.score },
        update: {},
      });
      // Repeated submissions of the same score must not reset the alert clock.
      await tx.submission.updateMany({
        where: { ...key, userId, score: { lt: run.score } },
        data: { score: run.score, submittedAt: new Date() },
      });
      return run;
    });
  }
}

function availableSeat() {
  const now = new Date();
  return { active: true, classroom: { OR: [
    { capacity: null }, { opensAt: { lte: now }, closesAt: { gt: now } },
  ] }, OR: [{ pausedUntil: null }, { pausedUntil: { lte: new Date() } }] };
}

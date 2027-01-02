import { Body, ConflictException, Controller, ForbiddenException, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import type { Actor } from '../identity/auth';
import { Campus } from '../settings/campus';
import { reserve } from './term-seats';

type Path = { org: string; branch: string };
const id = z.string().uuid();
const name = z.string().trim().min(1).max(80);
const command = z.discriminatedUnion('action', [
  z.object({ action: z.literal('open'), course: id, revision: z.number().int().positive(),
    name, capacity: z.number().int().min(1).max(10000),
    start: z.string().datetime(), end: z.string().datetime() }).strict(),
  z.object({ action: z.enum(['reserve','remove']), room: id, username: name }).strict(),
]);
type Command = z.infer<typeof command>;
type Db = Prisma.TransactionClient;

@Controller('api/v1/campus/:org/:branch/terms')
@UseGuards(AuthGuard('jwt'))
export class TermsController {
  constructor(private campus: Campus) {}

  @Get()
  dashboard(@Req() r: Actor, @Param() p: Path) {
    return this.campus.run(r.user.id, p.org, p.branch, async (tx, grant) => {
      if (grant.role !== 'BRANCH_MANAGER') throw new ForbiddenException();
      const user = { select: { username: true } };
      const rooms = await tx.classroom.findMany({
        where: { branchId: p.branch, capacity: { not: null } },
        orderBy: { name: 'asc' },
        select: { id: true, name: true, capacity: true, opensAt: true, closesAt: true, syllabus: true,
          seats: { where: { active: true }, select: { user } },
          waiting: { orderBy: { id: 'asc' }, select: { user } } },
      });
      const courses = await tx.course.findMany({ select: { id: true, title: true, revision: true } });
      return { rooms, courses };
    });
  }

  @Post()
  async change(@Req() r: Actor, @Param() p: Path, @Body() body: unknown) {
    try {
      return await this.campus.run(r.user.id, p.org, p.branch, async (tx, grant) => {
        if (grant.role !== 'BRANCH_MANAGER') throw new ForbiddenException();
        const cmd = command.parse(body);
        const branchId = p.branch;
        const rows = await tx.$queryRaw<{id:string}[]>`SELECT id FROM "Branch"
          WHERE id=${branchId} AND "organizationId"=${p.org} AND NOT suspended FOR UPDATE`;
        if (!rows.length || !await tx.branchRole.count({ where: { branchId, userId: r.user.id, role: 'BRANCH_MANAGER' } }))
          throw new ForbiddenException();
        const result = await this.apply(tx, branchId, cmd);
        await tx.peopleEvent.create({ data: { branchId, actor: r.user.id, action: cmd.action, detail: cmd } });
        return result;
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') throw new ConflictException();
      throw e;
    }
  }

  private async apply(tx: Db, branchId: string, cmd: Command) {
    if (cmd.action === 'open') {
      const course = await tx.course.findFirst({ where: { id: cmd.course, revision: cmd.revision } });
      const opensAt = new Date(cmd.start), closesAt = new Date(cmd.end);
      if (!course || !Array.isArray(course.chapters) || !course.chapters.length ||
          opensAt >= closesAt || closesAt <= new Date()) throw new ConflictException();
      const syllabus = { title: course.title, revision: course.revision, chapters: course.chapters };
      return tx.classroom.create({ data: { name: cmd.name, branchId, courseId: course.id,
        capacity: cmd.capacity, opensAt, closesAt, syllabus }, select: { id: true } });
    }
    const classroomId = cmd.room;
    if (!await tx.classroom.count({ where: { id: classroomId, branchId, capacity: { not: null } } }))
      throw new ForbiddenException();
    const role = await tx.branchRole.findFirst({ where: { branchId, role: 'STUDENT',
      user: { username: cmd.username, locked: false } } });
    if (!role) throw new ForbiddenException();
    const key = { classroomId, userId: role.userId };
    if (cmd.action === 'remove') {
      await tx.waitEntry.deleteMany({ where: key });
      await tx.seat.updateMany({ where: key, data: { active: false } });
      return { status: 'removed' };
    }
    return { status: await reserve(tx, classroomId, role.userId, true) };
  }
}

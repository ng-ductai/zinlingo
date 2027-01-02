import { Body, ConflictException, Controller, ForbiddenException, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import type { Actor } from '../identity/auth';
import { Campus } from './campus';

type Db = Prisma.TransactionClient;
type Path = { org: string; branch: string };
const id = z.string().min(1).max(120);
const date = z.string().date();
const input = z.discriminatedUnion('action', [
  z.object({ action: z.literal('link'), student: id, username: id }).strict(),
  z.object({ action: z.literal('pause'), student: id, room: id, until: z.string().datetime().nullable() }).strict(),
  z.object({ action: z.literal('transfer'), student: id, room: id, target: id,
    approved: z.literal(true), reason: id }).strict(),
  z.object({ action: z.literal('contract'), username: id, duty: z.enum(['TEACHER','ASSISTANT']),
    starts: date, ends: date }).strict(),
  z.object({ action: z.literal('assign'), contract: id, room: id, day: date }).strict(),
]);
type Command = z.infer<typeof input>;
function manager(role: string) {
  if (role !== 'BRANCH_MANAGER') throw new ForbiddenException();
}
async function member(tx: Db, branchId: string, username: string, role: string) {
  const row = await tx.branchRole.findFirst({ where: { branchId, role, user: { username, locked: false } } });
  if (!row) throw new ForbiddenException();
  return row.userId;
}
async function room(tx: Db, branchId: string, id: string) {
  if (!await tx.classroom.count({ where: { id, branchId } })) throw new ForbiddenException();
}

@Controller('api/v1/campus/:org/:branch/people')
@UseGuards(AuthGuard('jwt'))
export class PeopleController {
  constructor(private campus: Campus) {}

  @Get()
  list(@Req() r: Actor, @Param() p: Path) {
    return this.campus.run(r.user.id, p.org, p.branch, async (tx, grant) => {
      manager(grant.role);
      const where = { branchId: p.branch };
      return {
        students: await tx.campusStudent.findMany({ where: { ...where, organizationId: p.org },
          select: { id: true, lead: { select: { name: true } }, account: { select: { username: true } } } }),
        rooms: await tx.classroom.findMany({ where, select: { id: true, name: true } }),
        contracts: await tx.teachingContract.findMany({ where, include: {
          user: { select: { username: true } }, slots: true } }),
        history: await tx.peopleEvent.findMany({ where, orderBy: { at: 'desc' }, take: 50 }),
      };
    });
  }

  @Post()
  async write(@Req() r: Actor, @Param() p: Path, @Body() body: unknown) {
    try {
      return await this.campus.run(r.user.id, p.org, p.branch, async (tx, grant) => {
        manager(grant.role);
        const cmd = input.parse(body);
        const branchId = p.branch;
        const locked = await tx.$queryRaw<{id:string}[]>`SELECT id FROM "Branch" WHERE id=${branchId}
          AND "organizationId"=${p.org} AND NOT suspended FOR UPDATE`;
        if (!locked.length) throw new ForbiddenException();
        if (!await tx.branchRole.count({ where: { branchId, userId: r.user.id, role: 'BRANCH_MANAGER' } })) throw new ForbiddenException();
        await this.apply(tx, p, cmd);
        await tx.peopleEvent.create({ data: { branchId, actor: r.user.id, action: cmd.action, detail: cmd } });
        return { ok: true };
      });
    } catch (err) {
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') throw new ConflictException();
      throw err;
    }
  }

  private async apply(tx: Db, p: Path, cmd: Command) {
    const branchId = p.branch;
    if (cmd.action === 'contract') {
      if (cmd.ends < cmd.starts) throw new ConflictException();
      const userId = await member(tx, branchId, cmd.username, 'TEACHER');
      return tx.teachingContract.create({ data: { branchId, userId, duty: cmd.duty,
        starts: new Date(cmd.starts), ends: new Date(cmd.ends) } });
    }
    await this.handleProfile(tx, p, cmd);
  }

  private async handleProfile(tx: Db, p: Path, cmd: Exclude<Command,{action:'contract'}>) {
    const branchId = p.branch;
    if (cmd.action === 'assign') {
      await room(tx, branchId, cmd.room);
      const day = new Date(cmd.day);
      const contract = await tx.teachingContract.findFirst({ where: { id: cmd.contract, branchId,
        starts: { lte: day }, ends: { gte: day } }, include: { user: { select: { username: true } } } });
      if (!contract) throw new ConflictException();
      await member(tx, branchId, contract.user.username, 'TEACHER');
      return tx.teachingSlot.create({ data: { contractId: contract.id, classroomId: cmd.room, day } });
    }
    const where = { branchId, organizationId: p.org, id: cmd.student };
    if (cmd.action === 'link') {
      const userId = await member(tx, branchId, cmd.username, 'STUDENT');
      const linked = await tx.campusStudent.updateMany({ where: { ...where, userId: null }, data: { userId } });
      if (!linked.count) throw new ConflictException();
      return;
    }
    const student = await tx.campusStudent.findFirst({ where, include: { account: { select: { username: true } } } });
    if (!student?.account) throw new ConflictException();
    const userId = await member(tx, branchId, student.account.username, 'STUDENT');
    await this.changeSeat(tx, branchId, userId, cmd);
  }

  private async changeSeat(tx: Db, branchId: string, userId: string, cmd: Extract<Command,{action:'pause'|'transfer'}>) {
    await room(tx, branchId, cmd.room);
    const where = { userId, classroomId: cmd.room, active: true };
    if (cmd.action === 'pause') {
      const pausedUntil = cmd.until ? new Date(cmd.until) : null;
      if (pausedUntil && pausedUntil.getTime() <= Date.now()) throw new ConflictException();
      if (!(await tx.seat.updateMany({ where, data: { pausedUntil } })).count) throw new ConflictException();
      return;
    }
    await room(tx, branchId, cmd.target);
    const dest = { userId, classroomId: cmd.target };
    if (await tx.seat.count({ where: { ...dest, active: true } })) throw new ConflictException();
    const moved = await tx.seat.updateMany({ where: { ...where,
      OR: [{ pausedUntil: null }, { pausedUntil: { lte: new Date() } }] }, data: { active: false } });
    if (!moved.count) throw new ConflictException();
    await tx.seat.upsert({ where: { classroomId_userId: dest }, create: dest, update: { active: true, pausedUntil: null } });
  }
}

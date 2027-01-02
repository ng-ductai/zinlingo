import { BadRequestException, ConflictException, ForbiddenException, HttpException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Prisma } from '@prisma/client';
import { z } from 'zod';
import type { Actor } from '../identity/auth';
import { Campus } from '../settings/campus';
import type { Path } from './terms.service';
import { scheduleTimes } from './schedule-times';

const id = z.string().uuid();
const timing = {
  local: z.string().regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/),
  choice: z.enum(['early','late']).optional(),
  minutes: z.number().int().min(5).max(480),
  room: z.string().trim().min(1).max(60).transform(s => s.normalize().toUpperCase()),
};
const existing = { token: id, id, revision: z.number().int().positive() };
const schema = z.discriminatedUnion('action', [
  z.object({ token: id, action: z.literal('book'), classId: id, contract: id,
    weeks: z.number().int().min(1).max(52), ...timing }).strict(),
  z.object({ ...existing, action: z.literal('move'), ...timing }).strict(),
  z.object({ ...existing, action: z.literal('cancel') }).strict(),
]);
type TimedCommand = Exclude<z.infer<typeof schema>, { action: 'cancel' }>;
type Lesson = { id: string; class: string; contract: string; revision: number };

@Injectable()
export class ScheduleService {
  constructor(private campus: Campus) {}
  private cache = new Map<string, { until: number; rows: unknown[] }>();

  dashboard(r: Actor, { org, branch }: Path) {
    return this.campus.run(r.user.id,org,branch,async (tx,grant) => {
      if (grant.role !== 'BRANCH_MANAGER') throw new ForbiddenException();
      const { timezone } = await tx.branch.findUniqueOrThrow({ where: { id: branch } });
      const contracts = await tx.teachingContract.findMany({ where: { branchId: branch, duty: 'TEACHER' },
        select: { id: true, starts: true, ends: true, user: { select: { username: true } } } });
      const [v] = await tx.$queryRaw<{ version: string }[]>`SELECT max(seq)::text AS version FROM "ScheduleAction" WHERE branch=${branch}`;
      const key = JSON.stringify([org,branch,v?.version]);
      let entry = this.cache.get(key);
      if (!entry || entry.until <= Date.now()) {
        const rows = await tx.$queryRaw<unknown[]>`SELECT id,class,contract,room,starts,ends,revision,cancelled
          FROM "CampusSession" WHERE branch=${branch} ORDER BY starts`;
        if (this.cache.size >= 64) this.cache.clear();
        entry = { until: Date.now()+15000, rows };
        this.cache.set(key,entry);
      }
      const notices = await tx.$queryRaw`SELECT payload->>'action' AS action,payload->>'id' AS id,created
        FROM "ScheduleAction" WHERE branch=${branch} AND payload->>'action' IN ('move','cancel') ORDER BY seq DESC LIMIT 10`;
      return { timezone, contracts, lessons: entry.rows, notices };
    });
  }

  async change(r: Actor, { org, branch }: Path, body: unknown) {
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new BadRequestException();
    const c = parsed.data;
    const actor = r.user.id;
    const payload = JSON.stringify(c);
    try {
      return await this.campus.run(actor,org,branch,async (tx,grant) => {
        if (grant.role !== 'BRANCH_MANAGER') throw new ForbiddenException();
        const [site] = await tx.$queryRaw<{timezone:string}[]>`SELECT timezone FROM "Branch" WHERE id=${branch} FOR UPDATE`;
        if (!site || !await tx.branchRole.count({ where: { branchId: branch, userId: actor, role: 'BRANCH_MANAGER' } })) throw new ForbiddenException();
        const [prior] = await tx.$queryRaw<{same:boolean;result:unknown}[]>`
          SELECT payload=${payload}::jsonb AS same,result FROM "ScheduleAction"
          WHERE branch=${branch} AND actor=${actor} AND token=${c.token}`;
        if (prior) {
          if (!prior.same) throw new ConflictException();
          return prior.result;
        }
        const [rate] = await tx.$queryRaw<{n:number}[]>`SELECT count(*)::int AS n FROM "ScheduleAction"
          WHERE branch=${branch} AND actor=${actor} AND created>now()-interval '1 minute'`;
        if (rate && rate.n >= 30) throw new HttpException('Too many changes',429);
        const ids: string[] = [];
        let target: Lesson | undefined;
        if (c.action !== 'book') {
          [target] = await tx.$queryRaw<Lesson[]>`SELECT id,class,contract,revision FROM "CampusSession"
            WHERE branch=${branch} AND id=${c.id} AND NOT cancelled`;
          if (!target || target.revision !== c.revision) throw new ConflictException();
          const pinned = await tx.$queryRaw<unknown[]>`SELECT 1 FROM "AttendanceClosed" WHERE class=${target.class}
            UNION ALL SELECT 1 FROM "AttendanceRecord" WHERE session=${target.id}
            UNION ALL SELECT 1 FROM "MakeupPass" WHERE used=${target.id} LIMIT 1`;
          if (pinned.length) throw new ConflictException('Attendance exists');
        }
        if (c.action === 'cancel') {
          await tx.$executeRaw`UPDATE "CampusSession" SET cancelled=true,revision=revision+1 WHERE id=${c.id} AND branch=${branch}`;
          ids.push(c.id);
        } else {
          ids.push(...await this.place(tx,org,branch,site.timezone,c,target));
        }
        await tx.$executeRaw`INSERT INTO "ScheduleAction"(org,branch,actor,token,payload,result)
          VALUES(${org},${branch},${actor},${c.token},${payload}::jsonb,${JSON.stringify({ids})}::jsonb)`;
        return {ids};
      });
    } catch (e) {
      if ((e as {meta?:{code?:string}})?.meta?.code === '23P01') throw new ConflictException();
      throw e;
    }
  }

  private async place(tx: Prisma.TransactionClient, org: string, branch: string, timezone: string,
    c: TimedCommand, target: Lesson | undefined) {
    const ids: string[] = [];
    const classId = c.action === 'book' ? c.classId : target!.class;
    const contract = c.action === 'book' ? c.contract : target!.contract;
    const term = await tx.classroom.findFirst({ where: { id: classId, branchId: branch } });
    const closed = await tx.$queryRaw<unknown[]>`SELECT 1 FROM "AttendanceClosed" WHERE class=${classId}`;
    if (closed.length) throw new ConflictException('Term closed');
    const staff = await tx.teachingContract.findFirst({ where: { id: contract, branchId: branch, duty: 'TEACHER' } });
    if (!term?.opensAt || !term.closesAt || !staff || !await tx.branchRole.findFirst({
      where: { branchId: branch, userId: staff.userId, role: 'TEACHER' } })) throw new ForbiddenException();
    const times = scheduleTimes(c.local,timezone,c.action === 'book' ? c.weeks : 1,c.choice);
    if (!times.length) throw new BadRequestException('Check local time and DST');
    const day = new Intl.DateTimeFormat('sv-SE',{ timeZone: timezone });
    for (const start of times) {
      const end = new Date(+start + c.minutes*60000);
      if (start < term.opensAt || end > term.closesAt || day.format(start) < staff.starts.toISOString().slice(0,10)
        || day.format(+end-1) > staff.ends.toISOString().slice(0,10)) throw new ConflictException();
      const key = c.action === 'book' ? randomUUID() : c.id;
      if (c.action === 'book') {
        await tx.$executeRaw`INSERT INTO "CampusSession"(id,org,branch,class,contract,teacher,room,starts,ends)
          VALUES(${key},${org},${branch},${classId},${contract},${staff.userId},${c.room},${start},${end})`;
      } else {
        await tx.$executeRaw`UPDATE "CampusSession" SET room=${c.room},starts=${start},ends=${end},revision=revision+1
          WHERE id=${key} AND branch=${branch}`;
      }
      ids.push(key);
    }
    return ids;
  }
}

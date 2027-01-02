import { BadRequestException, ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Prisma } from '@prisma/client';
import { Campus } from '../settings/campus';
import { Repository } from '../../infrastructure/repository';
import { log } from '../../../../../packages/config/log';
import { campusNotice } from '../../../../../packages/messaging';
import { attendanceCommand, type AttendanceCommand } from './attendance-command';
import type { Actor } from '../identity/auth';
import type { Path } from './terms.service';

type Db = Prisma.TransactionClient;
type Session = { id:string; class:string; teacher:string; starts:Date; ends:Date; cancelled:boolean };
type RecordRow = { status:string; revision:number };
type PersonCommand = Exclude<AttendanceCommand,{action:'close'}>;
type Grant = { expires:Date; used:string|null };
type Summary = { status:string; count:number }[];

async function lesson(tx: Db, branch: string, id: string) {
  const [session] = await tx.$queryRaw<Session[]>`SELECT id,class,teacher,starts,ends,cancelled FROM "CampusSession"
    WHERE branch=${branch} AND id=${id}`;
  if (!session || session.cancelled) throw new ConflictException();
  return session;
}
async function unlocked(tx: Db, classId: string) {
  const rows = await tx.$queryRaw`SELECT 1 FROM "AttendanceClosed" WHERE class=${classId}`;
  if ((rows as unknown[]).length) throw new ConflictException('Term closed');
}
async function current(tx:Db, session:string, student:string) {
  const [row] = await tx.$queryRaw<RecordRow[]>`SELECT status,revision FROM "AttendanceRecord"
    WHERE session=${session} AND student=${student}`;
  return row;
}
async function seat(tx:Db, branch:string, room:string, student:string) {
  const member = await tx.branchRole.findFirst({where:{branchId:branch,userId:student,role:'STUDENT'}});
  const enrollment = await tx.seat.findUnique({where:{classroomId_userId:{classroomId:room,userId:student}}});
  if (!member || !enrollment?.active || enrollment.pausedUntil && enrollment.pausedUntil > new Date()) throw new ForbiddenException();
}
async function bounded<T>(work:Promise<T>):Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([work,new Promise<T>((_,reject)=>{timer=setTimeout(()=>reject(Error('Cache timeout')),200)})]);
  } finally { if (timer) clearTimeout(timer); }
}

@Injectable()
export class AttendanceService {
  constructor(private campus:Campus, private db:Repository) {}
  async detail(r:Actor,p:Path,id:string) {
    return this.campus.run(r.user.id,p.org,p.branch,async(tx,scope)=>{
      const s = await lesson(tx,p.branch,id);
      if (scope.role!=='BRANCH_MANAGER' && !(scope.role==='TEACHER' && s.teacher===r.user.id)) throw new ForbiddenException();
      const roster = await tx.$queryRaw<{userId:string;username:string}[]>`SELECT DISTINCT u.id AS "userId",u.username
        FROM "User" u WHERE u.id IN (SELECT "userId" FROM "Seat" WHERE "classroomId"=${s.class} AND active
          UNION SELECT student FROM "MakeupPass" WHERE used=${id}
          UNION SELECT student FROM "AttendanceRecord" WHERE session=${id}) ORDER BY u.username`;
      const records = await tx.$queryRaw`SELECT student,status,revision FROM "AttendanceRecord" WHERE session=${id}`;
      const passes = await tx.$queryRaw`SELECT student,expires,used FROM "MakeupPass" WHERE session=${id}`;
      const history = await tx.$queryRaw`SELECT actor,payload,result,created FROM "AttendanceAction"
        WHERE branch=${p.branch} AND payload->>'session'=${id} ORDER BY seq DESC LIMIT 100`;
      const closed = await tx.$queryRaw<unknown[]>`SELECT 1 FROM "AttendanceClosed" WHERE class=${s.class}`;
      return { roster, records, passes, history, closed:closed.length>0, summary:await this.summary(tx,p,s.id) };
    });
  }
  private async summary(tx:Db,p:Path,session:string) {
    const [row] = await tx.$queryRaw<{v:string}[]>`SELECT coalesce(max(seq),0)::text AS v FROM "AttendanceAction" WHERE branch=${p.branch}`;
    const key = 'campus:attendance:v1:'+p.org+':'+p.branch+':'+session+':'+row.v;
    try {
      const client = await bounded(this.db.jobs.client);
      const hit = await bounded(client.get(key));
      if (hit) return JSON.parse(hit) as Summary;
    } catch { log('api',{event:'attendance.cache.fallback'}); }
    const data = await tx.$queryRaw<Summary>`SELECT status,count(*)::int AS count FROM "AttendanceRecord"
      WHERE session=${session} GROUP BY status`;
    try {
      const client = await bounded(this.db.jobs.client);
      await bounded(client.set(key,JSON.stringify(data),{EX:30}));
    } catch { /* database remains authoritative */ }
    return data;
  }
  async mine(r:Actor) {
    const actor=r.user.id;
    const roles=await this.db.branchRole.findMany({where:{userId:actor,role:'STUDENT',
      branch:{suspended:false,organization:{campusSuspended:false}}},select:{branchId:true,branch:{select:{organizationId:true}}}});
    const notices:unknown[]=[], history:unknown[]=[];
    for(const role of roles) {
      const rows=await this.campus.run(actor,role.branch.organizationId,role.branchId,async(tx,scope)=>{
        if(scope.role!=='STUDENT') return {notices:[],history:[]};
        const notices=await tx.$queryRaw<unknown[]>`SELECT n.id,n.action,n.created,n.session,s.starts
          FROM "CampusNotice" n JOIN "CampusSession" s ON s.id=n.session
          WHERE n.branch=${role.branchId} AND n.student=${actor} ORDER BY n.created DESC LIMIT 30`;
        const history=await tx.$queryRaw<unknown[]>`SELECT a.session,a.status,a.revision,s.starts,c.name
          FROM "AttendanceRecord" a JOIN "CampusSession" s ON s.id=a.session JOIN "Classroom" c ON c.id=s.class
          WHERE a.branch=${role.branchId} AND a.student=${actor} ORDER BY s.starts DESC LIMIT 100`;
        return {notices,history};
      });
      notices.push(...rows.notices); history.push(...rows.history);
    }
    return {notices,history};
  }
  async change(r:Actor,p:Path,body:unknown) {
    const input=attendanceCommand.safeParse(body);
    if (!input.success) throw new BadRequestException();
    const c=input.data, actor=r.user.id, started=Date.now();
    const payload=JSON.stringify(c);
    try {
      return await this.campus.run(actor,p.org,p.branch,async(tx)=>{
        await tx.$queryRaw`SELECT id FROM "Branch" WHERE id=${p.branch} FOR UPDATE`;
        const grant=await tx.branchRole.findFirst({where:{branchId:p.branch,userId:actor,
          branch:{suspended:false,organization:{campusSuspended:false}}}});
        if (!grant || !['BRANCH_MANAGER','TEACHER'].includes(grant.role)) throw new ForbiddenException();
        const [prior]=await tx.$queryRaw<{same:boolean;result:Prisma.JsonValue}[]>`SELECT payload=${payload}::jsonb AS same,result
          FROM "AttendanceAction" WHERE branch=${p.branch} AND actor=${actor} AND token=${c.token}`;
        if (prior) {
          if (!prior.same) throw new ConflictException();
          return prior.result;
        }
        const result=await this.apply(tx,p,actor,grant.role,c);
        await tx.$executeRaw`INSERT INTO "AttendanceAction"(org,branch,actor,token,payload,result)
          VALUES(${p.org},${p.branch},${actor},${c.token},${payload}::jsonb,${JSON.stringify(result)}::jsonb)`;
        if (c.action!=='close') {
          const event=campusNotice(randomUUID(),p.org,p.branch,c.student,c.session,c.action);
          await tx.outbox.create({data:{id:event.id,kind:event.kind,payload:event}});
        }
        return result;
      });
    } finally { log('api',{event:'attendance.write',durationMs:Date.now()-started}); }
  }
  private async apply(tx:Db,p:Path,actor:string,role:string,c:AttendanceCommand) {
    if (c.action==='close') {
      if(role!=='BRANCH_MANAGER') throw new ForbiddenException();
      const room=await tx.classroom.findFirst({where:{id:c.classId,branchId:p.branch,capacity:{not:null}}});
      if(!room) throw new ForbiddenException();
      await tx.$executeRaw`INSERT INTO "AttendanceClosed"(org,branch,class,actor)
        VALUES(${p.org},${p.branch},${c.classId},${actor}) ON CONFLICT(class) DO NOTHING`;
      return {closed:true};
    }
    const s=await lesson(tx,p.branch,c.session);
    if(role!=='BRANCH_MANAGER' && !(role==='TEACHER' && s.teacher===actor && c.action==='mark')) throw new ForbiddenException();
    await unlocked(tx,s.class);
    if(c.action==='redeem') return this.redeem(tx,p,c,s);
    return this.record(tx,p,c,s,role);
  }
  private async record(tx:Db,p:Path,c:Exclude<PersonCommand,{action:'redeem'}>,s:Session,role:string) {
    const before=await current(tx,s.id,c.student);
    if(!before) {
      const makeup=await tx.$queryRaw<unknown[]>`SELECT 1 FROM "MakeupPass" WHERE used=${s.id} AND student=${c.student}`;
      if(!makeup.length) await seat(tx,p.branch,s.class,c.student);
      else if(!await tx.branchRole.findFirst({where:{branchId:p.branch,userId:c.student,role:'STUDENT'}})) throw new ForbiddenException();
    }
    if((before?.revision??0)!==c.revision) throw new ConflictException();
    if(before && (role!=='BRANCH_MANAGER' || !c.reason)) throw new ForbiddenException();
    if(before?.status==='EXCUSED') throw new ConflictException('Excused record is locked');
    const status=c.action==='excuse'?'EXCUSED':c.status;
    if(c.action==='excuse') {
      const expires=new Date(c.expires);
      if(before?.status!=='ABSENT' || expires<=new Date()) throw new ConflictException();
    }
    const rev=(before?.revision??0)+1;
    await tx.$executeRaw`INSERT INTO "AttendanceRecord"(org,branch,session,student,status,revision)
      VALUES(${p.org},${p.branch},${s.id},${c.student},${status},${rev})
      ON CONFLICT(session,student) DO UPDATE SET status=excluded.status,revision=excluded.revision`;
    if(c.action==='excuse') {
      await tx.$executeRaw`INSERT INTO "MakeupPass"(org,branch,session,student,expires)
        VALUES(${p.org},${p.branch},${s.id},${c.student},${new Date(c.expires)})`;
    }
    return {before:before??null,after:{status,revision:rev}};
  }
  private async redeem(tx:Db,p:Path,c:Extract<PersonCommand,{action:'redeem'}>,s:Session) {
    const [pass]=await tx.$queryRaw<Grant[]>`SELECT expires,used FROM "MakeupPass" WHERE session=${s.id} AND student=${c.student}`;
    if(!pass || pass.used || pass.expires<=new Date() || c.target===s.id) throw new ConflictException();
    const target=await lesson(tx,p.branch,c.target);
    await unlocked(tx,target.class);
    const source=await tx.classroom.findUniqueOrThrow({where:{id:s.class}});
    const dest=await tx.classroom.findUniqueOrThrow({where:{id:target.class}});
    if(!source.courseId || source.courseId!==dest.courseId || !dest.capacity || target.starts<=s.starts || target.starts>pass.expires) throw new ConflictException();
    const enrolled=await tx.seat.findUnique({where:{classroomId_userId:{classroomId:dest.id,userId:c.student}}});
    const count=await tx.seat.count({where:{classroomId:dest.id,active:true}});
    const [used]=await tx.$queryRaw<{n:number}[]>`SELECT count(*)::int AS n FROM "MakeupPass" p WHERE used=${target.id}
      AND NOT EXISTS (SELECT 1 FROM "Seat" t WHERE t."classroomId"=${dest.id} AND t."userId"=p.student AND t.active)`;
    if(!enrolled?.active && count+used.n>=dest.capacity) throw new ConflictException('No makeup seat');
    if(!await tx.branchRole.findFirst({where:{branchId:p.branch,userId:c.student,role:'STUDENT'}})) throw new ForbiddenException();
    if(await current(tx,target.id,c.student) || (await tx.$queryRaw<unknown[]>`SELECT 1 FROM "MakeupPass" WHERE used=${target.id} AND student=${c.student}`).length) throw new ConflictException();
    await tx.$executeRaw`UPDATE "MakeupPass" SET used=${target.id} WHERE session=${s.id} AND student=${c.student}`;
    return {used:target.id,student:c.student};
  }
}

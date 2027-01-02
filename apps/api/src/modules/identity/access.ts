import {
  Injectable,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { z } from 'zod';
import { Repository } from '../../infrastructure/repository';
import { type Actor } from './auth';
import {
  editable,
  roles,
} from '../../../../../packages/contracts/access';
type Principal = Actor['user'];
const name = z.string().trim().min(1).max(80);
@Injectable()
export class AccessService {
  constructor(private db: Repository) {}
  async configure(actor: Principal, body: unknown) {
    if (actor.role !== 'ADMIN') throw new ForbiddenException();
    const scope = { branchId: z.string().uuid(), version: z.number().int().nonnegative().max(2147483646) };
    const input = z.discriminatedUnion('action', [
      z.object({ ...scope, action: z.literal('policy'), name, showStatus: z.boolean().nullable() }).strict(),
      z.object({ ...scope, action: z.literal('grant'), username: name, policyName: name.nullable() }).strict(),
      z.object({ ...scope, action: z.literal('lock'), username: name, locked: z.boolean() }).strict(),
    ]).parse(body);
    const { branchId, version } = input;
    return this.db.$transaction(async tx => {
      const changed = await tx.branch.updateMany({
        where: { id: branchId, version, suspended: false }, data: { version: { increment: 1 } },
      });
      if (!changed.count) throw new ConflictException();
      const audit = (before: Record<string,string|boolean|null>, after: Record<string,string|boolean|null>) =>
        tx.configAudit.create({ data: { actorId: actor.id, action: 'access',
          before: { branchId, operation: input.action, ...before },
          after: { branchId, operation: input.action, ...after } } });
      if (input.action === 'policy') {
        const { name, showStatus } = input;
        const where = { branchId_name: { branchId, name } };
        const old = await tx.branchPolicy.findUnique({ where });
        if (showStatus === null) {
          if (!old || await tx.branchRole.count({ where: { branchId, policyName: name } }))
            throw new ConflictException();
          await tx.branchPolicy.delete({ where });
        } else {
          await tx.branchPolicy.upsert({ where, create: { branchId, name, showStatus }, update: { showStatus } });
        }
        await audit({ name, showStatus: old?.showStatus ?? null }, { name, showStatus });
      } else {
        const member = await tx.branchRole.findFirst({
          where: { branchId, user: { username: input.username, role: 'STUDENT' } },
        });
        if (!member || member.userId === actor.id) throw new ForbiddenException();
        const { userId } = member;
        if (input.action === 'lock') {
          const { locked } = input;
          const result = await tx.user.updateMany({
            where: { id: userId, role: 'STUDENT', locked: !locked }, data: { locked },
          });
          if (!result.count) throw new ConflictException();
          if (locked) {
            await tx.session.deleteMany({ where: { userId } });
            await tx.identityChallenge.deleteMany({ where: { userId } });
          }
          await audit({ userId, locked: !locked }, { userId, locked });
        } else {
          const { policyName } = input;
          if (policyName && !await tx.branchPolicy.findUnique({
            where: { branchId_name: { branchId, name: policyName } },
          })) throw new ForbiddenException();
          await tx.branchRole.update({ where: { branchId_userId: { branchId, userId } }, data: { policyName } });
          await audit({ userId, policyName: member.policyName }, { userId, policyName });
        }
      }
      return { version: version + 1 };
    });
  }

  async create(actor: Principal, body: unknown) {
    const input = z
      .union([
        z.object({ name, organizationId: z.string().uuid() }).strict(),
        z.object({ name, organization: name }).strict(),
      ])
      .parse(body);
    return this.db.$transaction(async (tx) => {
      const organization =
        'organizationId' in input
          ? { connect: { id: input.organizationId } }
          : { create: { name: input.organization } };
      const branch = await tx.branch.create({ data: { name: input.name, organization } });
      await tx.configAudit.create({
        data: { actorId: actor.id, action: 'access', before: {}, after: { ...branch } },
      });
      return branch;
    }).catch(error => {
      if (error?.code === 'P2002') throw new ConflictException();
      throw error;
    });
  }
  async assign(actor: Principal, body: unknown) {
    const { branchId, version, username, role } = z
      .object({
        branchId: z.string().uuid(),
        version: z.number().int().nonnegative().max(2147483646),
        username: name,
        role: z.enum(roles).nullable(),
      })
      .strict()
      .parse(body);
    return this.db.$transaction(async (tx) => {
      const grant = (userId: string) => ({ branchId_userId: { branchId, userId } });
      if (
        actor.role !== 'ADMIN' &&
        (await tx.branchRole.findUnique({ where: grant(actor.id) }))?.role !==
          'BRANCH_MANAGER'
      )
        throw new ForbiddenException();
      const lock = await tx.branch.updateMany({
        where: { id: branchId, version, suspended: false },
        data: { version: { increment: 1 } },
      });
      if (!lock.count) throw new ConflictException();
      const authority =
        actor.role === 'ADMIN'
          ? 'ADMIN'
          : (await tx.branchRole.findUnique({ where: grant(actor.id) }))?.role;
      if (authority !== 'ADMIN' && authority !== 'BRANCH_MANAGER')
        throw new ForbiddenException();
      const target = await tx.user.findUnique({
        where: { username },
        select: { id: true, role: true },
      });
      if (!target || target.id === actor.id || target.role === 'ADMIN')
        throw new ForbiddenException();
      const userId = target.id,
        where = grant(userId);
      const old = (await tx.branchRole.findUnique({ where }))?.role ?? null;
      if (!editable(authority, old, role)) throw new ForbiddenException();
      if (old === 'TEACHER')
        await tx.classroom.updateMany({
          where: { branchId, teacherId: userId },
          data: { teacherId: null },
        });
      if (old === 'STUDENT') {
        await tx.waitEntry.deleteMany({ where: { userId, classroom: { branchId } } });
        await tx.seat.updateMany({
          where: { userId, classroom: { branchId } },
          data: { active: false },
        });
      }
      if (role === null) await tx.branchRole.delete({ where });
      else
        await tx.branchRole.upsert({
          where,
          create: { branchId, userId, role },
          update: { role, policyName: null },
        });
      await tx.configAudit.create({
        data: {
          actorId: actor.id,
          action: 'access',
          before: { branchId, userId, role: old },
          after: { branchId, userId, role },
        },
      });
      return { version: version + 1 };
    });
  }
}

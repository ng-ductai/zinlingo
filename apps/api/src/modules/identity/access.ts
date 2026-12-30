import {
  Injectable,
  ForbiddenException,
  ConflictException,
  Controller,
  UseGuards,
  Get,
  Post,
  Req,
  Body,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { z } from 'zod';
import { Repository } from '../../infrastructure/repository';
import { AdminGuard, type Actor } from './auth';
import {
  editable,
  roles,
  type DirectoryEntry, type AccessView,
} from '../../../../../packages/contracts/access';
type Principal = Actor['user'];
const name = z.string().trim().min(1).max(80);
@Injectable()
export class AccessService {
  constructor(private db: Repository) {}
  async view(actor: Principal): Promise<AccessView> {
    const admin = actor.role === 'ADMIN';
    const organizations = admin
      ? await this.db.organization.findMany({ select: { id: true, name: true } })
      : [];
    const rows = await this.db.branch.findMany({
      where: admin ? {} : { roles: { some: { userId: actor.id } } },
      include: {
        policies: admin ? { select: { name: true, showStatus: true } } : false,
        organization: { select: { name: true } },
        roles: {
          select: { policy: true, role: true, userId: true, user: { select: { username: true } } },
        },
      },
      orderBy: { name: 'asc' },
    });
    return {
      admin,
      organizations,
      branches: rows.flatMap((row) => {
        const role = admin ? 'ADMIN' : row.roles.find((m) => m.userId === actor.id)?.role;
        if (!role) return [];
        const manage = role === 'ADMIN' || role === 'BRANCH_MANAGER';
        const policy = row.roles.find(m => m.userId === actor.id)?.policy;
        const members = row.roles
          .filter(
            (m) =>
              manage ||
              m.userId === actor.id ||
              (role === 'TEACHER' && m.role === 'STUDENT')
          )
          .map((m) => ({ username: m.user.username, role: m.role }));
        return [
          {
            id: row.id,
            name: row.name,
            organization: row.organization.name,
            role,
            version: manage ? row.version : 0,
            directory: manage || !!policy,
            showStatus: manage || !!policy?.showStatus,
            policies: admin ? row.policies : undefined,
            members,
          },
        ];
      }),
    };
  }
  async directory(actor: Principal, body: unknown): Promise<DirectoryEntry[]> {
    const { branchId, search, locked, offset } = z.object({
      branchId: z.string().uuid(), search: z.string().trim().max(80).default(''),
      locked: z.boolean().optional(), offset: z.number().int().min(0).max(1000000).default(0),
    }).strict().parse(body);
    return this.db.$transaction(async tx => {
      const admin = actor.role === 'ADMIN';
      const member = await tx.branchRole.findUnique({
        where: { branchId_userId: { branchId, userId: actor.id } }, include: { policy: true },
      });
      const manager = admin || member?.role === 'BRANCH_MANAGER';
      const show = manager || member?.policy?.showStatus;
      if ((!manager && !member?.policy) || (!show && locked !== undefined))
        throw new ForbiddenException();
      const rows = await tx.branchRole.findMany({
        where: { branchId, user: { username: { contains: search, mode: 'insensitive' }, locked } },
        select: { role: true, policyName: true, user: { select: { username: true, locked: true } } },
        orderBy: { user: { username: 'asc' } }, take: 25, skip: offset,
      });
      return rows.map(m => ({
        username: m.user.username, role: m.role,
        ...(show ? { locked: m.user.locked } : {}),
        ...(admin ? { policyName: m.policyName } : {}),
      }));
    }, { isolationLevel: 'RepeatableRead' });
  }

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
        where: { id: branchId, version }, data: { version: { increment: 1 } },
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
        where: { id: branchId, version },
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
      if (old === 'STUDENT')
        await tx.seat.updateMany({
          where: { userId, classroom: { branchId } },
          data: { active: false },
        });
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
@Controller('api/v1/access')
@UseGuards(AuthGuard('jwt'))
export class AccessController {
  constructor(private access: AccessService) {}
  @Get() view(@Req() r: Actor) {
    return this.access.view(r.user);
  }
  @Post('directory') directory(@Req() r: Actor, @Body() body: unknown) {
    return this.access.directory(r.user, body);
  }
  @Post('configure') @UseGuards(AdminGuard) configure(@Req() r: Actor, @Body() body: unknown) {
    return this.access.configure(r.user, body);
  }
  @Post('branches') @UseGuards(AdminGuard) create(
    @Req() r: Actor,
    @Body() body: unknown
  ) {
    return this.access.create(r.user, body);
  }
  @Post('roles') change(@Req() r: Actor, @Body() body: unknown) {
    return this.access.assign(r.user, body);
  }
}

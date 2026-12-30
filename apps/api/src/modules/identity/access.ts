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
  type AccessView,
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
        organization: { select: { name: true } },
        roles: {
          select: { role: true, userId: true, user: { select: { username: true } } },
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
            members,
          },
        ];
      }),
    };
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
          update: { role },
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

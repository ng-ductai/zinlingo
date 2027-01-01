import {
  Injectable,
  ForbiddenException,
} from '@nestjs/common';
import { z } from 'zod';
import { Repository } from '../../infrastructure/repository';
import { type Actor } from './auth';
import {
  directoryPageSize,
  type DirectoryEntry, type AccessView,
} from '../../../../../packages/contracts/access';
type Principal = Actor['user'];
@Injectable()
export class AccessQueries {
  constructor(private db: Repository) {}
  async view(actor: Principal, summary = false): Promise<AccessView> {
    const admin = actor.role === 'ADMIN';
    const organizations = admin
      ? await this.db.organization.findMany({ select: { id: true, name: true, version: true, timezone: true } })
      : [];
    const rows = await this.db.branch.findMany({
      where: admin ? {} : { suspended: false, roles: { some: { userId: actor.id } } },
      include: {
        policies: admin ? { select: { name: true, showStatus: true } } : false,
        organization: { select: { name: true } },
        roles: {
          where: summary ? { userId: actor.id } : undefined,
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
            name: row.name, timezone: row.timezone, suspended: row.suspended,
            organization: row.organization.name,
            organizationId: row.organizationId,
            role,
            version: manage ? row.version : 0,
            directory: manage || !!policy,
            showStatus: manage || !!policy?.showStatus,
            policies: admin ? row.policies : undefined,
            members: summary ? [] : members,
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
      if (!await tx.branch.count({ where: { id: branchId, suspended: false } })) throw new ForbiddenException();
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
        orderBy: { user: { username: 'asc' } }, take: directoryPageSize, skip: offset,
      });
      return rows.map(m => ({
        username: m.user.username, role: m.role,
        ...(show ? { locked: m.user.locked } : {}),
        ...(admin ? { policyName: m.policyName } : {}),
      }));
    }, { isolationLevel: 'RepeatableRead' });
  }

  async roster(actor: Principal, body: unknown) {
    const { branchId, offset } = z.object({
      branchId: z.string().uuid(),
      offset: z.number().int().min(0).max(1000000).default(0),
    }).strict().parse(body);
    return this.db.$transaction(async tx => {
      const branch = await tx.branch.findFirst({
        where: { id: branchId, suspended: false },
        select: { roles: { where: { userId: actor.id }, select: { role: true } } },
      });
      const role = actor.role === 'ADMIN' ? 'ADMIN' : branch?.roles[0]?.role;
      if (!branch || !role) throw new ForbiddenException();
      const all = role === 'ADMIN' || role === 'BRANCH_MANAGER';
      const rows = await tx.branchRole.findMany({
        where: {
          branchId,
          OR: all ? undefined : [
            { userId: actor.id },
            ...(role === 'TEACHER' ? [{ role: 'STUDENT' as const }] : []),
          ],
        },
        orderBy: { user: { username: 'asc' } },
        skip: offset, take: directoryPageSize + 1,
        select: { role: true, user: { select: { username: true } } },
      });
      return {
        members: rows.slice(0, directoryPageSize).map(m => ({
          username: m.user.username, role: m.role,
        })),
        next: rows.length > directoryPageSize ? offset + directoryPageSize : null,
      };
    }, { isolationLevel: 'RepeatableRead' });
  }
}

import { ConflictException, ForbiddenException, Injectable } from '@nestjs/common';
import { z } from 'zod';
import { Repository } from '../../infrastructure/repository';
import type { Actor } from './auth';

const key = {
  id: z.string().uuid(),
  version: z.number().int().min(0).max(2147483646),
};
const profile = {
  ...key,
  name: z.string().trim().min(1).max(80),
  timezone: z.string().trim().max(80).refine(zone => {
    if (!/^[a-z]/i.test(zone)) return false;
    try {
      new Intl.DateTimeFormat('en', { timeZone: zone });
      return true;
    } catch {
      return false;
    }
  }),
};
const input = z.discriminatedUnion('kind', [
  z.object({ kind: z.literal('organization'), ...profile }).strict(),
  z.object({ kind: z.literal('branch'), ...profile }).strict(),
  z.object({ kind: z.literal('status'), ...key, suspended: z.boolean() }).strict(),
]);

@Injectable()
export class ProfilesService {
  constructor(private db: Repository) {}

  async save(actor: Actor['user'], body: unknown) {
    if (actor.role !== 'ADMIN') throw new ForbiddenException();
    const change = input.parse(body);
    const { id, version, kind } = change;
    const fields = { id: true, name: true, timezone: true, version: true } as const;
    const branchFields = { ...fields, suspended: true, organizationId: true };
    const bump = { increment: 1 };
    try {
      return await this.db.$transaction(async tx => {
        const read = () => kind === 'organization'
          ? tx.organization.findUnique({ where: { id }, select: fields })
          : tx.branch.findUnique({ where: { id }, select: branchFields });
        const before = await read();
        if (!before) throw new ForbiddenException();
        const where = { id, version };
        const result = change.kind === 'organization'
          ? await tx.organization.updateMany({
              where, data: { name: change.name, timezone: change.timezone, version: bump },
            })
          : change.kind === 'status'
            ? await tx.branch.updateMany({
                where: { ...where, suspended: !change.suspended },
                data: { suspended: change.suspended, version: bump },
              })
            : await tx.branch.updateMany({
                where: { ...where, suspended: false },
                data: { name: change.name, timezone: change.timezone, version: bump },
              });
        if (!result.count) throw new ConflictException();
        const after = await read();
        await tx.configAudit.create({ data: {
          actorId: actor.id, action: 'access',
          before: { operation: kind, ...before }, after: { operation: kind, ...after },
        } });
        return after;
      });
    } catch (error) {
      if ((error as { code?: string })?.code === 'P2002') throw new ConflictException();
      throw error;
    }
  }
}

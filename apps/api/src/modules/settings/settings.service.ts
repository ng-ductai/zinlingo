import { Injectable, ConflictException, ForbiddenException } from '@nestjs/common';
import { z } from 'zod';
import { Repository } from '../../infrastructure/repository';
import {
  keys,
  valid,
  resolveSettings,
  type Policy,
  type Key,
  type Preferences,
} from '../../../../../packages/settings';
const values = z
  .record(z.string(), z.unknown())
  .refine((v) => Object.entries(v).every(([k, x]) => valid(k, x)))
  .transform((v) => v as Partial<Preferences>);
const update = z
  .object({ values, version: z.number().int().min(0).max(2147483646) })
  .strict();
const adminUpdate = update.extend({
  locked: z.array(z.enum(keys as [Key, ...Key[]])).max(keys.length),
});
const policy = (row: { values: unknown; locked: string[] }): Policy => ({
  values: values.parse(row.values),
  locked: row.locked as Key[],
});
@Injectable()
export class SettingsService {
  constructor(private db: Repository) {}
  async platform(actorId?: string, body?: unknown) {
    const row =
      body === undefined
        ? await this.db.platformSettings.findUniqueOrThrow({ where: { id: 1 } })
        : await this.db.$transaction(async (tx) => {
            if (!actorId) throw new ForbiddenException();
            const input = adminUpdate.parse(body);
            const before = await tx.platformSettings.findUniqueOrThrow({
              where: { id: 1 },
            });
            const result = await tx.platformSettings.updateMany({
              where: { id: 1, version: input.version },
              data: {
                values: input.values,
                locked: [...new Set(input.locked)],
                version: { increment: 1 },
              },
            });
            if (!result.count) throw new ConflictException();
            const after = await tx.platformSettings.findUniqueOrThrow({
              where: { id: 1 },
            });
            await tx.configAudit.create({
              data: { actorId, action: 'settings', before, after },
            });
            return after;
          });
    return { ...resolveSettings(policy(row)), values: row.values, version: row.version };
  }
  async personal(userId: string, body?: unknown, org?: string) {
    return this.db.$transaction(async (tx) => {
      if (body !== undefined) {
        await tx.$queryRaw`SELECT id FROM "PlatformSettings" WHERE id=1 FOR SHARE`;
        await tx.$queryRaw`SELECT id FROM "User" WHERE id=${userId} FOR UPDATE`;
      }
      const layers = [
        policy(await tx.platformSettings.findUniqueOrThrow({ where: { id: 1 } })),
      ];
      if (org !== undefined) {
        const member = await tx.membership.findUnique({
          where: {
            organizationId_userId: {
              userId,
              organizationId: z.string().min(1).max(100).parse(org),
            },
          },
          include: { organization: true },
        });
        if (!member) throw new ForbiddenException();
        layers.push(policy(member.organization));
      }
      let row = await tx.userPreferences.findUnique({ where: { userId } });
      if (body !== undefined) {
        const input = update.parse(body);
        if (input.version !== (row?.version ?? 0)) throw new ConflictException();
        if (resolveSettings(...layers).locked.some((k) => Object.hasOwn(input.values, k)))
          throw new ForbiddenException();
        // Keep dormant overrides while a platform lock hides them from the editor.
        const previous = values.parse(row?.values ?? {});
        const retained = Object.fromEntries(
          resolveSettings(...layers)
            .locked.filter((k) => Object.hasOwn(previous, k))
            .map((k) => [k, previous[k]])
        );
        const data = {
          values: { ...input.values, ...retained },
          version: input.version + 1,
        };
        row = await tx.userPreferences.upsert({
          where: { userId },
          create: { userId, ...data },
          update: data,
        });
      }
      const mine = values.parse(row?.values ?? {});
      const resolved = resolveSettings(...layers, { values: mine, locked: [] });
      for (const k of resolved.locked) delete mine[k];
      return { ...resolved, values: mine, version: row?.version ?? 0 };
    });
  }
}

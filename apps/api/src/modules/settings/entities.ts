import { Body, ConflictException, Controller, ForbiddenException, Get, NotFoundException, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { AdminGuard, type Actor } from '../identity/auth';
import { Repository } from '../../infrastructure/repository';
import { Campus } from './campus';

const entity = z.object({
  name: z.string().trim().min(1).max(180),
  country: z.string().regex(/^[A-Z]{2}$/),
  registration: z.string().trim().min(1).max(80).transform(s => s.toUpperCase()),
  currency: z.string().regex(/^[A-Z]{3}$/),
}).strict();
const assignment = z.object({
  entityId: z.string().uuid(),
  version: z.number().int().nonnegative(),
  timezone: z.string().max(80).refine(zone => {
    try { new Intl.DateTimeFormat('en', { timeZone: zone }); return zone === 'UTC' || zone.includes('/'); }
    catch { return false; }
  }),
  locale: z.string().max(48).refine(value => {
    try { return Intl.getCanonicalLocales(value).length === 1; }
    catch { return false; }
  }),
}).strict();

@Controller('api/v1/campus/:org')
@UseGuards(AuthGuard('jwt'))
export class EntitiesController {
  constructor(private db: Repository, private campus: Campus) {}

  @Get('entities') @UseGuards(AdminGuard)
  list(@Param('org') organizationId: string) {
    return this.db.legalEntity.findMany({ where: { organizationId }, orderBy: { name: 'asc' } });
  }

  @Post('entities') @UseGuards(AdminGuard)
  async create(@Param('org') organizationId: string, @Body() body: unknown, @Req() req: Actor) {
    const data = entity.parse(body);
    try {
      return await this.db.$transaction(async tx => {
        const org = await tx.organization.findFirst({ where: { id: organizationId, campusSuspended: false } });
        if (!org) throw new NotFoundException();
        const row = await tx.legalEntity.create({ data: { organizationId, ...data } });
        await tx.configAudit.create({ data: { action: 'access', actorId: req.user.id,
          before: {}, after: { organizationId, entityId: row.id } } });
        return row;
      });
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') throw new ConflictException();
      throw error;
    }
  }

  @Post(':branch/assignments') @UseGuards(AdminGuard)
  assign(@Param('org') organizationId: string, @Param('branch') id: string,
    @Body() body: unknown, @Req() req: Actor) {
    const input = assignment.parse(body);
    return this.db.$transaction(async tx => {
      const target = await tx.legalEntity.findFirst({ where: { organizationId, id: input.entityId } });
      if (!target) throw new NotFoundException();
      const updated = await tx.branch.updateMany({
        where: { organizationId, id, suspended: false, version: input.version, organization: { campusSuspended: false } },
        data: { version: { increment: 1 }, timezone: input.timezone },
      });
      if (!updated.count) throw new ConflictException();
      return tx.branchAssignment.create({ data: { ...input, organizationId, branchId: id,
        version: input.version + 1, changedBy: req.user.id } });
    });
  }

  @Get(':branch/assignments')
  history(@Param('org') organizationId: string, @Param('branch') branchId: string, @Req() req: Actor) {
    const read = (tx: Prisma.TransactionClient) => tx.branchAssignment.findMany({
      where: { organizationId, branchId }, orderBy: { version: 'desc' }, take: 50,
      include: { entity: { select: { name: true, currency: true, country: true } } },
    });
    if (req.user.role === 'ADMIN') return read(this.db);
    return this.campus.run(req.user.id, organizationId, branchId, (tx, scope) => {
      if (scope.role !== 'BRANCH_MANAGER') throw new ForbiddenException();
      return read(tx);
    });
  }
}

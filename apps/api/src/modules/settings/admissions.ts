import { Body, ConflictException, Controller, ForbiddenException, Get, NotFoundException, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Prisma } from '@prisma/client';
import { z } from 'zod';
import type { Actor } from '../identity/auth';
import { Campus } from './campus';

type Db = Prisma.TransactionClient;
type Path = { org: string; branch: string };
const field = z.string().trim().min(1).max(120);
const command = z.discriminatedUnion('action', [
  z.object({ action: z.literal('receive'), source: field, reference: field,
    contact: field, name: field, consent: z.literal(true) }).strict(),
  z.object({ action: z.literal('schedule'), id: field, version: z.number().int().nonnegative(),
    advisor: field, appointment: z.string().datetime() }).strict(),
  z.object({ action: z.literal('convert'), id: field }).strict(),
]);
const scope = (p: Path) => ({ organizationId: p.org, branchId: p.branch });
function manager(role: string) {
  if (role !== 'BRANCH_MANAGER') throw new ForbiddenException();
}

@Controller('api/v1/campus/:org/:branch/leads')
@UseGuards(AuthGuard('jwt'))
export class AdmissionsController {
  constructor(private campus: Campus) {}

  @Get()
  list(@Req() r: Actor, @Param() p: Path) {
    return this.campus.run(r.user.id, p.org, p.branch, async (tx, grant) => {
      manager(grant.role);
      return tx.admissionLead.findMany({ where: scope(p), include: { student: true },
        orderBy: { consentedAt: 'desc' }, take: 100 });
    });
  }

  @Post()
  change(@Req() r: Actor, @Param() p: Path, @Body() body: unknown) {
    return this.campus.run(r.user.id, p.org, p.branch, async (tx, grant) => {
      manager(grant.role);
      return this.apply(tx, p, command.parse(body), r.user.id);
    });
  }

  private async apply(tx: Db, p: Path, cmd: z.infer<typeof command>, createdBy: string) {
    const area = scope(p);
    if (cmd.action === 'receive') {
      const { source, reference, name, contact } = cmd;
      const where = { ...area, source, reference };
      await tx.admissionLead.createMany({ data: [{ ...where, name, contact, createdBy }], skipDuplicates: true });
      const row = await tx.admissionLead.findFirstOrThrow({ where });
      if (row.name !== name || row.contact !== contact) throw new ConflictException();
      return { id: row.id };
    }
    const where = { ...area, id: cmd.id };
    const [lead] = await tx.$queryRaw<{ id: string }[]>`SELECT id FROM "AdmissionLead"
      WHERE id=${cmd.id} AND "organizationId"=${p.org} AND "branchId"=${p.branch} FOR UPDATE`;
    if (!lead) throw new NotFoundException();
    const link = { ...area, leadId: cmd.id };
    const existing = await tx.campusStudent.findFirst({ where: link });
    if (cmd.action === 'convert') {
      return existing ?? tx.campusStudent.create({ data: { ...link, createdBy } });
    }
    if (existing || Date.parse(cmd.appointment) <= Date.now()) throw new ConflictException();
    const advisor = await tx.branchRole.findFirst({ where: { branchId: p.branch,
      role: { in: ['BRANCH_MANAGER', 'TEACHER'] }, user: { username: cmd.advisor, locked: false } } });
    if (!advisor) throw new ForbiddenException();
    const result = await tx.admissionLead.updateMany({ where: { ...where, version: cmd.version },
      data: { advisor: cmd.advisor, appointment: new Date(cmd.appointment), version: { increment: 1 } } });
    if (!result.count) throw new ConflictException();
    return { id: lead.id };
  }
}

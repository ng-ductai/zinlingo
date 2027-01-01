import { Controller, ForbiddenException, Get, Injectable, Param, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Prisma } from '@prisma/client';
import type { Actor } from '../identity/auth';
import { Repository } from '../../infrastructure/repository';

type Scope = { organizationId: string; branchId: string; role: string };
@Injectable()
export class Campus {
  constructor(private db: Repository) {}

  async run<T>(userId: string, organizationId: string, branchId: string,
    handle: (tx: Prisma.TransactionClient, scope: Scope) => Promise<T>) {
    return this.db.$transaction(async tx => {
      const grant = await tx.branchRole.findFirst({
        where: { userId, branchId, branch: {
          organizationId, suspended: false, organization: { campusSuspended: false },
        } },
        select: { role: true },
      });
      if (!grant) throw new ForbiddenException();
      await tx.$queryRaw`SELECT set_config('campus.org', ${organizationId}, true), set_config('campus.branch', ${branchId}, true) AS branch`;
      return handle(tx, { organizationId, branchId, role: grant.role });
    });
  }
}
@Controller('api/v1/campus/:org/:branch')
@UseGuards(AuthGuard('jwt'))
export class CampusController {
  constructor(private campus: Campus) {}
  @Get('scope')
  scope(@Req() r: Actor, @Param('org') org: string, @Param('branch') branch: string) {
    return this.campus.run(r.user.id, org, branch, async (_, scope) => scope);
  }
}

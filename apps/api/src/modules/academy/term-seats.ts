import { ConflictException } from '@nestjs/common';
import type { Prisma } from '@prisma/client';

// Every caller holds the branch row lock through commit (including transfers).
export async function reserve(tx: Prisma.TransactionClient, classroomId: string, userId: string, queue: boolean) {
  const room = await tx.classroom.findUniqueOrThrow({ where: { id: classroomId } });
  if (room.closesAt && room.closesAt <= new Date()) throw new ConflictException();
  const key = { classroomId, userId };
  const where = { classroomId_userId: key };
  if ((await tx.seat.findUnique({ where }))?.active) return 'enrolled';
  if (room.capacity !== null) {
    const occupied = await tx.seat.count({ where: { classroomId, active: true } });
    // Callers have validated and locked the branch. Scope the reservation lookup even on legacy routes.
    const branch = await tx.branch.findUniqueOrThrow({where:{id:room.branchId}});
    await tx.$queryRaw`SELECT set_config('campus.org',${branch.organizationId},true),set_config('campus.branch',${branch.id},true)`;
    const [extra] = await tx.$queryRaw<{n:number}[]>`SELECT coalesce(max(n),0)::int AS n FROM (
      SELECT count(*) AS n FROM "MakeupPass" p JOIN "CampusSession" s ON s.id=p.used
      WHERE s.class=${classroomId} AND NOT s.cancelled AND s.ends>now() AND p.student<>${userId}
        AND NOT EXISTS (SELECT 1 FROM "Seat" t WHERE t."classroomId"=${classroomId} AND t."userId"=p.student AND t.active)
      GROUP BY p.used) counts`;
    const first = await tx.waitEntry.findFirst({ where: { classroomId }, orderBy: { id: 'asc' } });
    if (occupied + extra.n >= room.capacity || (first && first.userId !== userId)) {
      if (!queue) throw new ConflictException();
      await tx.waitEntry.upsert({ where, create: key, update: {} });
      return 'waiting';
    }
    await tx.waitEntry.deleteMany({ where: key });
  }
  await tx.seat.upsert({ where, create: key, update: { active: true, pausedUntil: null } });
  return 'enrolled';
}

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
    const first = await tx.waitEntry.findFirst({ where: { classroomId }, orderBy: { id: 'asc' } });
    if (occupied >= room.capacity || (first && first.userId !== userId)) {
      if (!queue) throw new ConflictException();
      await tx.waitEntry.upsert({ where, create: key, update: {} });
      return 'waiting';
    }
    await tx.waitEntry.deleteMany({ where: key });
  }
  await tx.seat.upsert({ where, create: key, update: { active: true, pausedUntil: null } });
  return 'enrolled';
}

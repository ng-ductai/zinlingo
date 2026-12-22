import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { redis } from '../../../../packages/config/redis';
import { Queue } from 'bullmq';
@Injectable()
export class Repository extends PrismaClient implements OnModuleDestroy {
  readonly jobs = new Queue('lingo', {
    connection: {
      ...redis(),
      maxRetriesPerRequest: 1,
      enableOfflineQueue: false,
    },
  });
  async onModuleDestroy() {
    await this.jobs.close();
    await this.$disconnect();
  }
  profile(id: string) {
    return this.user.findUniqueOrThrow({
      where: { id },
      select: {
        username: true,
        profileData: { select: { minutes: true } },
        role: true,
        cards: true,
        days: { orderBy: { day: 'desc' }, take: 365 },
      },
    });
  }
}
export function secret() {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) throw Error('Set JWT_SECRET (32+ characters)');
  return value;
}

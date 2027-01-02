import { PrismaClient } from '@prisma/client';
import { Queue, Worker } from 'bullmq';
import {
  completed,
  noticeKind, campusNotice, type CampusNotice,
  completion,
  retryDelay,
  type EventBus,
  type Completion,
} from '../../../packages/messaging';
import { log } from '../../../packages/config/log';
import { redis } from '../../../packages/config/redis';
export function startEvents(db: PrismaClient) {
  const name = 'learning-events';
  const queue = new Queue(name, {
    connection: { ...redis(), maxRetriesPerRequest: 1 },
  });
  const bus: EventBus = {
    async publish(event) {
      await queue.add(event.kind, event, {
        jobId: event.id,
        attempts: 8,
        backoff: { type: 'exponential', delay: 1000 },
        removeOnComplete: 500,
        removeOnFail: 1000,
      });
    },
  };
  const consumer = new Worker<Completion | CampusNotice>(
    name,
    async (job) => {
      const e = job.data;
      if(job.id!==e.id) throw Error('Unsupported event');
      if(e.kind===noticeKind) {
        const n=campusNotice(e.id,e.org,e.branch,e.student,e.session,e.action);
        await db.$transaction(async tx=>{
          const receipt=await tx.consumedEvent.createMany({data:[{id:n.id}],skipDuplicates:true});
          if(!receipt.count) return;
          await tx.$queryRaw`SELECT set_config('campus.org',${n.org},true),set_config('campus.branch',${n.branch},true)`;
          await tx.$executeRaw`INSERT INTO "CampusNotice"(id,org,branch,student,session,action)
            VALUES(${n.id},${n.org},${n.branch},${n.student},${n.session},${n.action}) ON CONFLICT(id) DO NOTHING`;
        });
        log('worker',{event:'campus.notice.delivered'});
        return;
      }
      if(e.kind!==completed) throw Error('Unsupported event');
      const { day, mode } = completion(e.id, e.day, e.mode);
      await db.$transaction(async (tx) => {
        const receipt = await tx.consumedEvent.createMany({
          data: [{ id: e.id }],
          skipDuplicates: true,
        });
        if (!receipt.count) return;
        await tx.activity.upsert({
          where: { day_mode: { day, mode } },
          create: { day, mode, total: 1 },
          update: { total: { increment: 1 } },
        });
      });
    },
    { connection: redis() }
  );
  consumer.on('error', (e) =>
    log('worker', { event: 'consumer.error', error: e.name })
  );
  consumer.on('failed', (job, e) =>
    log('worker', { event: 'delivery.failed', job: job?.id, error: e.name })
  );
  let stopped = false;
  async function relay() {
    let failures = 0;
    while (!stopped) {
      let delay = 1000;
      try {
        const rows = await db.outbox.findMany({
          where: { sentAt: null, kind: { in:[completed,noticeKind] } },
          orderBy: { createdAt: 'asc' },
          take: 50,
        });
        for (const row of rows) {
          if (stopped) break;
          if(row.kind===noticeKind) {
            const n=row.payload as unknown as CampusNotice;
            await bus.publish(campusNotice(row.id,n.org,n.branch,n.student,n.session,n.action));
          } else {
            const payload=row.payload as {day:string;mode:string};
            await bus.publish(completion(row.id,payload.day,payload.mode));
          }
          await db.outbox.updateMany({
            where: { id: row.id, sentAt: null },
            data: { sentAt: new Date() },
          });
        }
        failures = 0;
        if (rows.length === 50) delay = 10;
      } catch {
        delay = retryDelay(++failures);
        log('worker', { event: 'relay.retry', delay });
      }
      if (!stopped) await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  const running = relay();
  return {
    consumer,
    async close() {
      stopped = true;
      await running;
      await consumer.close();
      await queue.close();
    },
  };
}

import { log } from '../../../packages/config/log';
import { Worker } from 'bullmq';
import { PrismaClient } from '@prisma/client';
import { Client } from 'minio';
const db = new PrismaClient();
const storage = new Client({
  endPoint: process.env.S3_HOST || 'localhost',
  port: 9000,
  useSSL: false,
  accessKey: process.env.MINIO_ROOT_USER!,
  secretKey: process.env.MINIO_ROOT_PASSWORD!,
});
const worker = new Worker(
  'lingo',
  async (job) => {
    if (job.name !== 'export') throw Error('Unknown task');
    const bucket = 'lingo';
    if (!(await storage.bucketExists(bucket))) await storage.makeBucket(bucket);
    const key = 'exports/words-' + job.id + '.json';
    const words = await db.word.findMany({ orderBy: { en: 'asc' } });
    await storage.putObject(bucket, key, Buffer.from(JSON.stringify(words)));
    return key;
  },
  {
    connection: { host: process.env.REDIS_HOST || 'localhost' },
    concurrency: 1,
  }
);
worker.on('completed', (job) =>
  log('worker', { event: 'export', job: job.id })
);
worker.on('failed', (job, e) =>
  log('worker', { event: 'failed', job: job?.id, error: e.name })
);
process.on('SIGTERM', async () => {
  await worker.close();
  await db.$disconnect();
});

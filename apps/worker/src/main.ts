import { version } from '../../../packages/config/version';
import { createServer } from 'node:http';
import { startEvents } from './events';
import { redis } from '../../../packages/config/redis';
import { log } from '../../../packages/config/log';
import { Worker } from 'bullmq';
import { PrismaClient } from '@prisma/client';
import { Client } from 'minio';
const db = new PrismaClient();
const storage = new Client({
  endPoint: process.env.S3_HOST || 'localhost',
  port: Number(process.env.S3_PORT || 9000),
  useSSL: process.env.S3_TLS === 'true',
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
    connection: redis(),
    concurrency: 1,
  }
);
worker.on('completed', (job) => log('worker', { event: 'export', job: job.id }));
worker.on('failed', (job, e) =>
  log('worker', { event: 'failed', job: job?.id, error: e.name })
);
worker.on('error', (e) => log('worker', { event: 'worker.error', error: e.name }));
const events = startEvents(db);
let closing = false;
const probe = createServer(async (req, res) => {
  if (req.url === '/version') {
    res.setHeader('Content-Type', 'application/json');
    return res.end(JSON.stringify({ version }));
  }
  if (req.url === '/live') return res.end('ok');
  if (req.url !== '/ready') {
    res.statusCode = 404;
    return res.end();
  }
  try {
    if (
      closing ||
      !events.consumer.isRunning() ||
      !worker.isRunning() ||
      (await worker.client).status !== 'ready'
    )
      throw Error();
    await db.$queryRawUnsafe('SELECT 1');
    res.end('ready');
  } catch {
    res.statusCode = 503;
    res.end('unavailable');
  }
}).listen(4001);
process.once('SIGTERM', async () => {
  closing = true;
  probe.close();
  await Promise.all([worker.close(), events.close()]);
  await db.$disconnect();
});

import { version } from '../../../packages/config/version';
import 'reflect-metadata';
import { trace } from '@opentelemetry/api';
import { log } from '../../../packages/config/log';
import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { collectDefaultMetrics, register, Histogram } from 'prom-client';
import type { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'node:crypto';
import { App } from './app.module';
import { InputFilter } from './common/input.filter';
async function main() {
  const app = await NestFactory.create(App);
  app.enableShutdownHooks();
  app.useGlobalFilters(new InputFilter());
  const origins = (
    process.env.ORIGINS || 'http://localhost:3000,http://localhost:3001'
  ).split(',');
  app.enableCors({ origin: origins, credentials: true });
  collectDefaultMetrics();
  const latency = new Histogram({
    name: 'lingo_http_seconds',
    help: 'HTTP latency',
    labelNames: ['status', 'method'],
  });
  app.use((req: Request, res: Response, next: NextFunction) => {
    const id = randomUUID();
    const traceId = trace.getActiveSpan()?.spanContext().traceId;
    res.setHeader('X-Request-ID', id);
    res.setHeader('Cache-Control', 'no-store');
    const end = latency.startTimer();
    res.on('finish', () => {
      end({ status: String(res.statusCode), method: req.method });
      if (req.path.startsWith('/api/'))
        log('api', {
          id,
          traceId,
          route: req.route?.path,
          method: req.method,
          status: res.statusCode,
        });
    });
    if (
      !['GET', 'HEAD', 'OPTIONS'].includes(req.method) &&
      (!origins.includes(req.headers.origin || '') || !req.is('application/json'))
    )
      return res.sendStatus(403);
    next();
  });
  SwaggerModule.setup(
    'docs',
    app,
    SwaggerModule.createDocument(
      app,
      new DocumentBuilder().setTitle('Zinlingo API').setVersion(version).build()
    )
  );
  await app.listen(Number(process.env.PORT || 4000), process.env.HOST || '0.0.0.0');
}
void main();

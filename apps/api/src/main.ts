import { RecordPort } from './learning/port';
import { PrismaRecordAdapter } from './learning/prisma';
import { trace } from '@opentelemetry/api';
import { FsrsScheduler } from './scheduler';
import { log } from '../../../packages/config/log';
import 'reflect-metadata';
import {
  Module,
  Controller,
  Get,
  Res,
  Catch,
  ArgumentsHost,
  ExceptionFilter,
} from '@nestjs/common';
import { NestFactory, APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import {
  ThrottlerGuard,
  ThrottlerModule,
  SkipThrottle,
} from '@nestjs/throttler';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { collectDefaultMetrics, register, Histogram } from 'prom-client';
import type { Request, Response, NextFunction } from 'express';
import { randomUUID } from 'node:crypto';
import { Repository, secret } from './data';
import {
  SessionStrategy,
  AuthController,
  AuthService,
  AdminGuard,
} from './auth';
import { StudyController, StudyService, AdminController } from './study';
@Catch(ZodError, Prisma.PrismaClientKnownRequestError)
class InputFilter implements ExceptionFilter {
  catch(
    err: ZodError | Prisma.PrismaClientKnownRequestError,
    host: ArgumentsHost
  ) {
    const code =
      err instanceof ZodError
        ? 400
        : err.code === 'P2002'
        ? 409
        : err.code === 'P2025'
        ? 404
        : 500;
    host
      .switchToHttp()
      .getResponse<Response>()
      .status(code)
      .json({ statusCode: code });
  }
}
@SkipThrottle()
@Controller()
class Health {
  constructor(private db: Repository) {}
  @Get('live') live() {
    return { ok: true };
  }
  @Get(['health', 'ready']) async ready() {
    await this.db.$queryRawUnsafe('SELECT 1');
    return { ok: true };
  }
  @Get('metrics') async metrics(@Res() res: Response) {
    res.type(register.contentType).send(await register.metrics());
  }
}
@Module({ providers: [Repository], exports: [Repository] })
class StorageModule {}
@Module({
  imports: [
    StorageModule,
    PassportModule,
    JwtModule.register({ secret: secret(), signOptions: { expiresIn: '7d' } }),
  ],
  controllers: [AuthController],
  providers: [SessionStrategy, AuthService, AdminGuard],
  exports: [AdminGuard, PassportModule],
})
class IdentityModule {}
@Module({
  imports: [StorageModule, IdentityModule],
  controllers: [StudyController],
  providers: [
    StudyService,
    FsrsScheduler,
    { provide: RecordPort, useClass: PrismaRecordAdapter },
  ],
})
class LearningModule {}
@Module({
  imports: [StorageModule, IdentityModule],
  controllers: [AdminController],
})
class ContentAdminModule {}
@Module({
  imports: [
    StorageModule,
    IdentityModule,
    LearningModule,
    ContentAdminModule,
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
  ],
  controllers: [Health],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
class App {}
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
      (!origins.includes(req.headers.origin || '') ||
        !req.is('application/json'))
    )
      return res.sendStatus(403);
    next();
  });
  SwaggerModule.setup(
    'docs',
    app,
    SwaggerModule.createDocument(
      app,
      new DocumentBuilder().setTitle('Lingo API').setVersion('3').build()
    )
  );
  await app.listen(4000, '0.0.0.0');
}
void main();

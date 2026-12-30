import { Header } from '@nestjs/common';
import { version } from '../../../../packages/config/version';
import type { Response } from 'express';
import { Controller, Get, Res } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { register } from 'prom-client';
import { HealthService } from './health.service';

@SkipThrottle()
@Controller()
export class Health {
  constructor(private health: HealthService) {}
  @Get('api/v1/version') @Header('Cache-Control', 'no-store') info() {
    return { version, api: 'v1' };
  }
  @Get('live') live() {
    return { ok: true };
  }
  @Get(['health', 'ready']) async ready() {
    return this.health.check();
  }
  @Get('metrics') async metrics(@Res() res: Response) {
    res.type(register.contentType).send(await register.metrics());
  }
}

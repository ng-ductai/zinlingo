import type { Response } from 'express';
import { Controller, Get, Res } from '@nestjs/common';
import { SkipThrottle } from '@nestjs/throttler';
import { register } from 'prom-client';
import { HealthService } from './health.service';

@SkipThrottle()
@Controller()
export class Health {
  constructor(private health: HealthService) {}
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

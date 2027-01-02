import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Actor } from '../identity/auth';
import { ScheduleService } from './schedule.service';

import type { Path } from './terms.service';
@Controller('api/v1/campus/:org/:branch/schedule')
@UseGuards(AuthGuard('jwt'))
export class ScheduleController {
  constructor(private schedule: ScheduleService) {}

  @Get()
  dashboard(@Req() r: Actor, @Param() p: Path) {
    return this.schedule.dashboard(r, p);
  }

  @Post()
  change(@Req() r: Actor, @Param() p: Path, @Body() body: unknown) {
    return this.schedule.change(r, p, body);
  }
}

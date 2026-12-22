import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Req,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

import { StudyService } from '../application/study.service';
import type { Actor } from '../../identity/auth';
@Controller(['api/v1', 'api'])
export class StudyController {
  constructor(private service: StudyService) {}
  @Get('words') list() {
    return this.service.list();
  }
  @Post('results') @UseGuards(AuthGuard('jwt')) record(
    @Req() r: Actor,
    @Body() body: unknown
  ) {
    return this.service.record(r.user.id, body, r.get('Idempotency-Key'));
  }
  @Put('saved/:id') @UseGuards(AuthGuard('jwt')) async save(
    @Req() r: Actor,
    @Param('id', ParseUUIDPipe) wordId: string,
    @Body() body: unknown
  ) {
    return this.service.save(r.user.id, wordId, body);
  }
}

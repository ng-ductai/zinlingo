import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { CardsGuard } from '../../settings/controls.controller';
import { AuthGuard } from '@nestjs/passport';
import type { Actor } from '../../identity/auth';
import { ContextService } from '../application/context.service';

@Controller('api/v1')
@UseGuards(AuthGuard('jwt'), CardsGuard)
export class ContextController {
  constructor(private service: ContextService) {}
  @Post('notebook/words')
  add(@Req() req: Actor, @Body() body: unknown) {
    return this.service.add(req.user.id, body);
  }
  @Get('cards/due')
  deck(@Req() req: Actor) {
    return this.service.deck(req.user.id);
  }
  @Post('cards/review')
  grade(@Req() req: Actor, @Body() body: unknown) {
    return this.service.grade(req.user.id, body);
  }
}

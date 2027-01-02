import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Actor } from '../identity/auth';
import { TermsService, type Path } from './terms.service';

@Controller('api/v1/campus/:org/:branch/terms')
@UseGuards(AuthGuard('jwt'))
export class TermsController {
  constructor(private terms: TermsService) {}

  @Get()
  dashboard(@Req() r: Actor, @Param() p: Path) {
    return this.terms.dashboard(r, p);
  }

  @Post()
  change(@Req() r: Actor, @Param() p: Path, @Body() body: unknown) {
    return this.terms.change(r, p, body);
  }
}

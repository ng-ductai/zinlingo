import {
  Body,
  Controller,
  Get,
  Put,
  Query,
  Req,
  UseGuards,
  Injectable,
  ExecutionContext,
  CanActivate,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminGuard, type Actor } from '../identity/auth';
import { ControlsService } from './controls.service';

@Injectable()
export class CardsGuard implements CanActivate {
  constructor(private controls: ControlsService) {}
  async canActivate(ctx: ExecutionContext) {
    const r = ctx.switchToHttp().getRequest<Actor>();
    return (await this.controls.access(r.user.id)).cards;
  }
}
@Controller('api/v1')
export class ControlsController {
  constructor(private controls: ControlsService) {}
  @Get('configuration') publicConfig() {
    return this.controls.publicConfig();
  }
  @Get('features/me') @UseGuards(AuthGuard('jwt')) access(@Req() r: Actor) {
    return this.controls.access(r.user.id);
  }
  @Get('admin/controls') @UseGuards(AuthGuard('jwt'), AdminGuard) read() {
    return this.controls.read();
  }
  @Put('admin/controls') @UseGuards(AuthGuard('jwt'), AdminGuard) save(
    @Req() r: Actor,
    @Body() body: unknown
  ) {
    return this.controls.save(r.user.id, body);
  }
  @Get('admin/audit') @UseGuards(AuthGuard('jwt'), AdminGuard) history(
    @Query() query: unknown
  ) {
    return this.controls.history(query);
  }
}

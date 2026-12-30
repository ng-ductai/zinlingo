import { Controller, Body, Req, UseGuards, Get, Put, Query } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminGuard, type Actor } from '../identity/auth';
import { SettingsService } from './settings.service';
@Controller('api/v1')
@UseGuards(AuthGuard('jwt'))
export class SettingsController {
  constructor(private settings: SettingsService) {}
  @Get('settings/me') read(@Req() r: Actor, @Query('organization') org?: string) {
    return this.settings.personal(r.user.id, undefined, org);
  }
  @Put('settings/me') save(@Req() r: Actor, @Body() body: unknown) {
    return this.settings.personal(r.user.id, body ?? null);
  }
  @Get('admin/settings') @UseGuards(AdminGuard) defaults() {
    return this.settings.platform();
  }
  @Put('admin/settings') @UseGuards(AdminGuard) set(
    @Req() r: Actor,
    @Body() body: unknown
  ) {
    return this.settings.platform(r.user.id, body ?? null);
  }
}

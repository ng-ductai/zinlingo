import { Module, Controller, Get, Post, Body, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ControlsService } from '../settings/controls.service';
import { SettingsModule } from '../settings/settings.module';
import { StorageModule } from '../../infrastructure/storage.module';
import { AdminGuard } from '../identity/auth';
import { IdentityModule } from '../identity/identity.module';
import type { Actor } from '../identity/auth';
import { StudioService } from './studio.service';
@Controller('api/v1')
class StudioController {
  constructor(
    private service: StudioService,
    private controls: ControlsService
  ) {}
  @Get('media') async media() {
    await this.controls.requireFeature('media');
    return this.service.media();
  }
  @Get('admin/studio') @UseGuards(AuthGuard('jwt'), AdminGuard) list() {
    return this.service.list();
  }
  @Post('admin/studio') @UseGuards(AuthGuard('jwt'), AdminGuard) edit(
    @Req() r: Actor,
    @Body() data: unknown
  ) {
    return this.service.edit(r.user.id, data);
  }
}
@Module({
  imports: [SettingsModule, StorageModule, IdentityModule],
  controllers: [StudioController],
  providers: [StudioService],
})
export class StudioModule {}

import { ProfilesService } from './profiles.service';
import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminGuard, type Actor } from './auth';
import { AccessService } from './access';

@Controller('api/v1/access')
@UseGuards(AuthGuard('jwt'))
export class AccessController {
  constructor(private access: AccessService, private profiles: ProfilesService) {}
  @Post('profile')
  @UseGuards(AdminGuard)
  profile(@Req() r: Actor, @Body() body: unknown) {
    return this.profiles.save(r.user, body);
  }
  @Get() view(@Req() r: Actor) {
    return this.access.view(r.user);
  }
  @Post('directory') directory(@Req() r: Actor, @Body() body: unknown) {
    return this.access.directory(r.user, body);
  }
  @Post('configure')
  @UseGuards(AdminGuard)
  configure(@Req() r: Actor, @Body() body: unknown) {
    return this.access.configure(r.user, body);
  }
  @Post('branches') @UseGuards(AdminGuard) create(
    @Req() r: Actor,
    @Body() body: unknown
  ) {
    return this.access.create(r.user, body);
  }
  @Post('roles') change(@Req() r: Actor, @Body() body: unknown) {
    return this.access.assign(r.user, body);
  }
}

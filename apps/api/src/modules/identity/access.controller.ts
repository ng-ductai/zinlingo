import { AccessQueries } from './access.queries';
import { ProfilesService } from './profiles.service';
import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminGuard, type Actor } from './auth';
import { AccessService } from './access';

@Controller('api/v1/access')
@UseGuards(AuthGuard('jwt'))
export class AccessController {
  constructor(private access: AccessService, private profiles: ProfilesService, private queries: AccessQueries) {}
  @Post('profile')
  @UseGuards(AdminGuard)
  profile(@Req() r: Actor, @Body() body: unknown) {
    return this.profiles.save(r.user, body);
  }
  @Get() view(@Req() r: Actor) {
    return this.queries.view(r.user);
  }
  @Get('summary') summary(@Req() r: Actor) {
    return this.queries.view(r.user, true);
  }
  @Post('roster') roster(@Req() r: Actor, @Body() body: unknown) {
    return this.queries.roster(r.user, body);
  }
  @Post('directory') directory(@Req() r: Actor, @Body() body: unknown) {
    return this.queries.directory(r.user, body);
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

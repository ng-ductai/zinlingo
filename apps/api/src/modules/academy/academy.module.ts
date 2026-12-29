import { CoursesController } from './courses.controller';
import { CoursesService } from './courses.service';
import { IdentityModule } from '../identity/identity.module';
import { Module, Controller, Body, Get, Post, Put, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { StorageModule } from '../../infrastructure/storage.module';
import type { Actor } from '../identity/auth';
import { test } from './catalog';
import { AcademyService } from './academy.service';
@Controller('api/v1/academy')
class AcademyController {
  constructor(private service: AcademyService) {}
  @Get() async catalog() {
    return { lessons: await this.service.list(), test };
  }
  @Get('me') @UseGuards(AuthGuard('jwt')) book(@Req() r: Actor) {
    return this.service.book(r.user.id);
  }
  @Put('profile') @UseGuards(AuthGuard('jwt')) profile(
    @Req() r: Actor,
    @Body() body: unknown
  ) {
    return this.service.profile(r.user.id, body);
  }
  @Post('placement') placement(@Body() body: unknown) {
    return this.service.placement(body);
  }
  @Post('answer') @UseGuards(AuthGuard('jwt')) answer(
    @Req() r: Actor,
    @Body() body: unknown
  ) {
    return this.service.answer(r.user.id, body);
  }
}
@Controller('api/v1/grading')
class GradingController {
  constructor(private service: AcademyService) {}
  @Post('attempts') grade(@Body() body: unknown) {
    return this.service.grade(body);
  }
}
@Module({
  imports: [StorageModule, IdentityModule],
  controllers: [AcademyController, CoursesController, GradingController],
  providers: [AcademyService, CoursesService],
})
export class AcademyModule {}

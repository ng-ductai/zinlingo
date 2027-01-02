import { AttendanceController, MyAttendanceController } from './attendance.controller';
import { AttendanceService } from './attendance.service';
import { ScheduleController } from './schedule.controller';
import { ScheduleService } from './schedule.service';
import { TermsService } from './terms.service';
import { TermsController } from './terms.controller';
import { ClassroomsController } from './classrooms.controller';
import { ClassroomsService } from './classrooms.service';
import { CoursesController } from './courses.controller';
import { CoursesService } from './courses.service';
import { IdentityModule } from '../identity/identity.module';
import { Module, Controller, Body, Get, Post, Put, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ControlsService } from '../settings/controls.service';
import { SettingsModule } from '../settings/settings.module';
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
  constructor(
    private service: AcademyService,
    private controls: ControlsService
  ) {}
  @Post('attempts') async grade(@Body() body: unknown) {
    await this.controls.requireFeature('dictation');
    return this.service.grade(body);
  }
}
@Module({
  imports: [SettingsModule, StorageModule, IdentityModule],
  controllers: [
    ClassroomsController,
    AcademyController,
    CoursesController, TermsController, ScheduleController, AttendanceController, MyAttendanceController,
    GradingController,
  ],
  providers: [AttendanceService, ScheduleService, TermsService, ClassroomsService, AcademyService, CoursesService],
})
export class AcademyModule {}

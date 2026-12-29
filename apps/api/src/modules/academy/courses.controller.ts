import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminGuard, type Actor } from '../identity/auth';
import { CoursesService } from './courses.service';
@Controller('api/v1')
@UseGuards(AuthGuard('jwt'))
export class CoursesController {
  constructor(private courses: CoursesService) {}
  @Get('admin/courses') @UseGuards(AdminGuard) list() {
    return this.courses.list();
  }
  @Post('admin/courses') @UseGuards(AdminGuard) save(@Body() body: unknown) {
    return this.courses.save(body);
  }
  @Post('admin/courses/exempt') @UseGuards(AdminGuard) exempt(@Body() body: unknown) {
    return this.courses.exempt(body);
  }
  @Get('courses') paths(@Req() r: Actor) {
    return this.courses.paths(r.user.id);
  }
  @Post('courses/enroll') enroll(@Req() r: Actor, @Body() body: unknown) {
    return this.courses.enroll(r.user.id, body);
  }
}

import { Body, Controller, Get, Param, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Actor } from '../identity/auth';
import type { Path } from './terms.service';
import { AttendanceService } from './attendance.service';

@Controller('api/v1/campus/:org/:branch/attendance')
@UseGuards(AuthGuard('jwt'))
export class AttendanceController {
  constructor(private attendance:AttendanceService) {}
  @Get(':session')
  detail(@Req() r:Actor,@Param() p:Path & {session:string}) {
    return this.attendance.detail(r,p,p.session);
  }
  @Post()
  change(@Req() r:Actor,@Param() p:Path,@Body() body:unknown) {
    return this.attendance.change(r,p,body);
  }
}
@Controller('api/v1/attendance/me')
@UseGuards(AuthGuard('jwt'))
export class MyAttendanceController {
  constructor(private attendance:AttendanceService) {}
  @Get()
  mine(@Req() r:Actor) { return this.attendance.mine(r); }
}

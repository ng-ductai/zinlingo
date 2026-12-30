import { Controller, Body, Req, UseGuards, Get, Post } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import type { Actor } from '../identity/auth';
import { ClassroomsService } from './classrooms.service';
@Controller('api/v1/classrooms')
@UseGuards(AuthGuard('jwt'))
export class ClassroomsController {
  constructor(private rooms: ClassroomsService) {}
  @Get() list(@Req() r: Actor) {
    return this.rooms.list(r.user);
  }
  @Post() change(@Req() r: Actor, @Body() body: unknown) {
    return this.rooms.change(r.user, body);
  }
}

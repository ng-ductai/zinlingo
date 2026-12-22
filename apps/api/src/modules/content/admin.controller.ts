import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminGuard } from '../identity/auth';
import { CatalogService } from './catalog.service';
@Controller(['api/v1/admin', 'api/admin'])
@UseGuards(AuthGuard('jwt'), AdminGuard)
export class AdminController {
  constructor(private catalog: CatalogService) {}
  @Get('activity') activity() {
    return this.catalog.activity();
  }
  @Get('overview') overview() {
    return this.catalog.overview();
  }
  @Post('words') add(@Body() data: unknown) {
    return this.catalog.add(data);
  }
  @Put('words/:id') edit(@Param('id', ParseUUIDPipe) id: string, @Body() data: unknown) {
    return this.catalog.edit(id, data);
  }
  @Post('export') backup() {
    return this.catalog.backup();
  }
  @Get('export/:id') status(@Param('id') id: string) {
    return this.catalog.status(id);
  }
}

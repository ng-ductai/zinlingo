import {
  Controller,
  Get,
  Post,
  Put,
  Param,
  Body,
  Req,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AdminGuard, type Actor } from '../../identity/auth';
import { BillingService } from '../application/billing.service';
@Controller('api/v1/billing')
export class BillingController {
  constructor(private billing: BillingService) {}
  @Get('plans') plans() {
    return this.billing.catalog();
  }
  @UseGuards(AuthGuard('jwt')) @Get('me') account(@Req() r: Actor) {
    return this.billing.account(r.user.id);
  }
  @UseGuards(AuthGuard('jwt')) @Post('orders') order(
    @Req() r: Actor,
    @Body() data: unknown
  ) {
    return this.billing.order(r.user.id, r.get('Idempotency-Key'), data);
  }
}
@Controller('api/v1/admin/billing')
@UseGuards(AuthGuard('jwt'), AdminGuard)
export class BillingAdminController {
  constructor(private billing: BillingService) {}
  @Get('orders') orders() {
    return this.billing.overview();
  }
  @Post('orders/:id') decide(
    @Req() r: Actor,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: unknown
  ) {
    return this.billing.settle(id, r.user.id, data);
  }
  @Put('plans/:code') update(@Param('code') code: string, @Body() data: unknown) {
    return this.billing.update(code, data);
  }
}

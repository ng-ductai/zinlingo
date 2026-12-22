import { Module } from '@nestjs/common';
import { IdentityModule } from '../identity/identity.module';
import { StorageModule } from '../../infrastructure/storage.module';
import {
  BillingController,
  BillingAdminController,
} from './presentation/billing.controller';
import { BillingService } from './application/billing.service';
import { PaymentProvider } from './domain/pricing';
import { SandboxProvider } from './infrastructure/sandbox';
@Module({
  imports: [StorageModule, IdentityModule],
  providers: [BillingService, { provide: PaymentProvider, useClass: SandboxProvider }],
  controllers: [BillingController, BillingAdminController],
})
export class BillingModule {}

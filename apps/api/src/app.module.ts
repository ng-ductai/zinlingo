import { SettingsModule } from './modules/settings/settings.module';
import { StudioModule } from './modules/studio/studio.module';
import { AcademyModule } from './modules/academy/academy.module';
import { HealthService } from './common/health.service';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { StorageModule } from './infrastructure/storage.module';
import { IdentityModule } from './modules/identity/identity.module';
import { LearningModule } from './modules/learning/learning.module';
import { ContentAdminModule } from './modules/content/content.module';
import { BillingModule } from './modules/billing/billing.module';
import { Health } from './common/health.controller';
@Module({
  imports: [
    SettingsModule,
    StorageModule,
    IdentityModule,
    AcademyModule,
    StudioModule,
    LearningModule,
    ContentAdminModule,
    BillingModule,
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 120 }]),
  ],
  controllers: [Health],
  providers: [HealthService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class App {}

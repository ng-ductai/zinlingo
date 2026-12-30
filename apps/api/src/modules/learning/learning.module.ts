import { ContextController } from './presentation/context.controller';
import { ContextService } from './application/context.service';
import { StudyService } from './application/study.service';
import { StudyController } from './presentation/study.controller';
import { RecordPort } from './application/record.port';
import { PrismaRecordAdapter } from './infrastructure/prisma-record.adapter';
import { FsrsScheduler } from './infrastructure/fsrs.adapter';
import { Module } from '@nestjs/common';

import { SettingsModule } from '../settings/settings.module';
import { StorageModule } from '../../infrastructure/storage.module';
import { IdentityModule } from '../identity/identity.module';
@Module({
  imports: [SettingsModule, StorageModule, IdentityModule],
  controllers: [StudyController, ContextController],
  providers: [
    StudyService,
    ContextService,
    FsrsScheduler,
    { provide: RecordPort, useClass: PrismaRecordAdapter },
  ],
})
export class LearningModule {}

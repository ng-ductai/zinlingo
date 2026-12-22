import { StudyService } from './application/study.service';
import { StudyController } from './presentation/study.controller';
import { RecordPort } from './application/record.port';
import { PrismaRecordAdapter } from './infrastructure/prisma-record.adapter';
import { FsrsScheduler } from './infrastructure/fsrs.adapter';
import { Module } from '@nestjs/common';

import { StorageModule } from '../../infrastructure/storage.module';
import { IdentityModule } from '../identity/identity.module';
@Module({
  imports: [StorageModule, IdentityModule],
  controllers: [StudyController],
  providers: [
    StudyService,
    FsrsScheduler,
    { provide: RecordPort, useClass: PrismaRecordAdapter },
  ],
})
export class LearningModule {}

import { CatalogService } from './catalog.service';
import { AdminController } from './admin.controller';
import { Module } from '@nestjs/common';

import { StorageModule } from '../../infrastructure/storage.module';
import { IdentityModule } from '../identity/identity.module';
@Module({
  imports: [StorageModule, IdentityModule],
  controllers: [AdminController],
  providers: [CatalogService],
})
export class ContentAdminModule {}

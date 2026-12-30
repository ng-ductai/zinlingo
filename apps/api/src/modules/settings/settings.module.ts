import { ControlsService } from './controls.service';
import { ControlsController, CardsGuard } from './controls.controller';
import { Module } from '@nestjs/common';
import { IdentityModule } from '../identity/identity.module';
import { StorageModule } from '../../infrastructure/storage.module';
import { SettingsController } from './settings.controller';
import { SettingsService } from './settings.service';
@Module({
  imports: [StorageModule, IdentityModule],
  controllers: [SettingsController, ControlsController],
  providers: [SettingsService, ControlsService, CardsGuard],
  exports: [ControlsService, CardsGuard],
})
export class SettingsModule {}

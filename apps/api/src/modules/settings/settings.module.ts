import { PeopleController } from './people';
import { AdmissionsController } from './admissions';
import { EntitiesController } from './entities';
import { Campus, CampusController } from './campus';
import { ControlsService } from './controls.service';
import { ControlsController, CardsGuard } from './controls.controller';
import { Module } from '@nestjs/common';
import { IdentityModule } from '../identity/identity.module';
import { StorageModule } from '../../infrastructure/storage.module';
import { SettingsController } from './settings.controller';
import { SettingsService } from './settings.service';
@Module({
  imports: [StorageModule, IdentityModule],
  controllers: [PeopleController, AdmissionsController, EntitiesController, CampusController, SettingsController, ControlsController],
  providers: [Campus, SettingsService, ControlsService, CardsGuard],
  exports: [Campus, ControlsService, CardsGuard],
})
export class SettingsModule {}

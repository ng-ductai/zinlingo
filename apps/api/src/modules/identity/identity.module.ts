import { ProfilesService } from './profiles.service';
import { IdentityController, IdentityService } from './recovery';
import { AccessController } from './access.controller';
import { AccessService } from './access';
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { register } from 'prom-client';
import { secret } from '../../infrastructure/repository';
import { SessionStrategy, AuthController, AuthService, AdminGuard } from './auth';
import { StorageModule } from '../../infrastructure/storage.module';
@Module({
  imports: [
    StorageModule,
    PassportModule,
    JwtModule.register({ secret: secret(), signOptions: { expiresIn: '7d' } }),
  ],
  controllers: [IdentityController, AccessController, AuthController],
  providers: [ProfilesService, IdentityService, AccessService, SessionStrategy, AuthService, AdminGuard],
  exports: [AdminGuard, PassportModule],
})
export class IdentityModule {}

import { AccessService, AccessController } from './access';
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
  controllers: [AccessController, AuthController],
  providers: [AccessService, SessionStrategy, AuthService, AdminGuard],
  exports: [AdminGuard, PassportModule],
})
export class IdentityModule {}

import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthController } from './auth.controller';
import { CurrentUser } from './current-user.service';
import { JwtForwardGuard } from './jwt-forward.guard';
import { MeController } from './me.controller';

@Global()
@Module({
  controllers: [AuthController, MeController],
  providers: [CurrentUser, { provide: APP_GUARD, useClass: JwtForwardGuard }],
  exports: [CurrentUser],
})
export class AuthModule {}

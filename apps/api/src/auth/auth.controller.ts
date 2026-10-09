import { Body, Controller, HttpCode, Inject, Post } from '@nestjs/common';
import { type AuthApi, type LoginResponse } from '@simbox/contracts';
import { SIMS } from '../sims-api/sims-api.tokens';
import { LoginBody } from './dto/login.dto';
import { Public } from './public.decorator';

/** Sign-in goes straight to SIMS; the JWT it returns is the one the rest of your system uses. */
@Controller('auth')
export class AuthController {
  constructor(@Inject(SIMS.Auth) private readonly auth: AuthApi) {}

  @Public()
  @Post('login')
  @HttpCode(200)
  async login(@Body() body: LoginBody): Promise<LoginResponse> {
    const session = await this.auth.login(body.userName.trim(), body.password);
    return { token: session.token, expiresAt: session.expiresAt };
  }

  @Post('logout')
  @HttpCode(204)
  async logout(): Promise<void> {
    await this.auth.logout();
  }
}

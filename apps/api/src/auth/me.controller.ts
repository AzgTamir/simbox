import { Controller, Get } from '@nestjs/common';
import { type MeDto } from '@simbox/contracts';
import { CurrentUser } from './current-user.service';

@Controller('me')
export class MeController {
  constructor(private readonly currentUser: CurrentUser) {}

  /** Name only. Roles stay on the server. */
  @Get()
  async me(): Promise<MeDto> {
    const user = await this.currentUser.get();
    return { userName: user.userName, displayName: user.displayName };
  }
}

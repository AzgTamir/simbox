import { Inject, Injectable } from '@nestjs/common';
import { type IdentityApi, type SimsUser } from '@simbox/contracts';
import { RequestContext } from '../common/request-context';
import { SIMS } from '../sims-api/sims-api.tokens';

/** Who is calling, from SIMS `me`. Asked once per request however many services need it. */
@Injectable()
export class CurrentUser {
  constructor(@Inject(SIMS.Identity) private readonly identity: IdentityApi) {}

  get(): Promise<SimsUser> {
    return RequestContext.memo('sims.me', () => this.identity.me());
  }
}

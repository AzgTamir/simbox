import { Injectable } from '@nestjs/common';
import { type AuthApi, type Session } from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** AuthApi against your API (SIMS). Each SIMS_API_CALL() below is one call to wire up. */
@Injectable()
export class SimsAuthClient implements AuthApi {
  /**
   * Sends: { userName, password }. No JWT yet: this is the sign-in itself.
   * Expects: Session { token: the SIMS JWT, expiresAt: ISO date string | null }.
   * Wrong name or password: throw ApiException(401, BAD_CREDENTIALS, "Wrong username or password.").
   */
  async login(userName: string, password: string): Promise<Session> {
    return SIMS_API_CALL(); // SIMS sign-in: check the name and password, return the user's JWT
  }

  /**
   * Sends: no body. JWT: forward RequestContext.token().
   * Expects: nothing (any 2xx). If SIMS has no sign-out call, make this method do nothing.
   */
  async logout(): Promise<void> {
    return SIMS_API_CALL(); // SIMS sign-out: end the session behind this JWT
  }
}

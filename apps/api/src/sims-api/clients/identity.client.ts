import { Injectable } from '@nestjs/common';
import { type IdentityApi, type SimsUser } from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** IdentityApi against your API (SIMS). */
@Injectable()
export class SimsIdentityClient implements IdentityApi {
  /**
   * Sends: no body. JWT: forward RequestContext.token().
   * Expects: SimsUser {
   *   userName: string, displayName: string, isSysAdmin: boolean,
   *   projectRoles: { projectId: string, role: Role (0 Viewer, 1 Developer, 2 Admin, 3 SysAdmin) }[]
   * }. Bad or expired JWT: throw ApiException(401, UNAUTHORIZED, "Your session ended. Sign in again.").
   */
  async me(): Promise<SimsUser> {
    return SIMS_API_CALL(); // SIMS "me": who this JWT belongs to and their role on each project
  }
}

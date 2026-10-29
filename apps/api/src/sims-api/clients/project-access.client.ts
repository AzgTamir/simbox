import { Injectable } from '@nestjs/common';
import { type ProjectAccessApi, type ProjectAccessEntry } from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** ProjectAccessApi against your API (SIMS Permission rows). SIMS checks who may do each call. */
@Injectable()
export class SimsProjectAccessClient implements ProjectAccessApi {
  /**
   * Sends: projectId. JWT: forward RequestContext.token().
   * Expects: ProjectAccessEntry[] — { id, objectName, objectType: AccessObjectType (0 User, 1 LdapGroup),
   *   role: Role (0–3) } each.
   */
  async list(projectId: string): Promise<ProjectAccessEntry[]> {
    return SIMS_API_CALL(); // SIMS list a project's Permission rows
  }
}

import { Injectable } from '@nestjs/common';
import { type NewProjectAccessEntry, type ProjectAccessApi, type ProjectAccessEntry } from '@simbox/contracts';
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

  /**
   * Sends: projectId + NewProjectAccessEntry { objectName, objectType, role }. JWT: forward RequestContext.token().
   * Expects: the new ProjectAccessEntry (with its id).
   */
  async add(projectId: string, entry: NewProjectAccessEntry): Promise<ProjectAccessEntry> {
    return SIMS_API_CALL(); // SIMS add a Permission row to a project
  }

  /**
   * Sends: projectId, entryId. JWT: forward RequestContext.token().
   * Expects: nothing (2xx). Removing your own entry: SIMS's 403 with its own message.
   */
  async remove(projectId: string, entryId: string): Promise<void> {
    return SIMS_API_CALL(); // SIMS remove a Permission row
  }
}

import { Injectable } from '@nestjs/common';
import { type Center, type Network, type Project, type ReferenceApi, type Tag } from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** ReferenceApi against your API (SIMS): the lookup lists. Each call: no body, forward RequestContext.token(). */
@Injectable()
export class SimsReferenceClient implements ReferenceApi {
  /** Expects: Project[] — { id, name (display name) } each. */
  async projects(): Promise<Project[]> {
    return SIMS_API_CALL(); // SIMS list projects
  }

  /** Expects: Center[] — { id, name } each. */
  async centers(): Promise<Center[]> {
    return SIMS_API_CALL(); // SIMS list centers
  }

  /** Expects: Network[] — { id, name } each. */
  async networks(): Promise<Network[]> {
    return SIMS_API_CALL(); // SIMS list networks
  }

  /** Expects: Tag[] — { id, name } each. */
  async tags(): Promise<Tag[]> {
    return SIMS_API_CALL(); // SIMS list tags
  }
}

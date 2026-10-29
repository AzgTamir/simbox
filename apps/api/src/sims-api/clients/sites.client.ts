import { Injectable } from '@nestjs/common';
import { type Site, type SitesApi } from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** SitesApi against your API (SIMS). */
@Injectable()
export class SimsSitesClient implements SitesApi {
  /**
   * Sends: no body. JWT: forward RequestContext.token().
   * Expects: Site[] — { id, name } each.
   */
  async list(): Promise<Site[]> {
    return SIMS_API_CALL(); // SIMS list sites
  }
}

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

  /**
   * Sends: { name }. JWT: forward RequestContext.token().
   * Expects: the new Site { id, name }. Not allowed or name taken: SIMS's 403 / 409 with its own message.
   */
  async create(name: string): Promise<Site> {
    return SIMS_API_CALL(); // SIMS create site
  }
}

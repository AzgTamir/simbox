import { Injectable } from '@nestjs/common';
import { type Item, type Page, type SearchApi, type SimsSearchQuery } from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** SearchApi against your API (SIMS). */
@Injectable()
export class SimsSearchClient implements SearchApi {
  /**
   * Sends: SimsSearchQuery — every field optional except paging:
   *   q (free text over name, description, IP, MAC, MAC annotation, tag name, network name, Mandalab ID),
   *   projectId ('none' = items with no project), projectIds (any of these), centerId, tagId, networkId,
   *   kind (ObjectKind), hardwareModelId, page (1 = first page), pageSize.
   *   JWT: forward RequestContext.token().
   * Expects: Page<Item> { items: Item[] (only items the caller may see, never restricted ones), total, page, pageSize }.
   */
  async search(q: SimsSearchQuery): Promise<Page<Item>> {
    return SIMS_API_CALL(); // SIMS search over devices, switches and PDUs the caller can see
  }
}

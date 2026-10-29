import { Injectable } from '@nestjs/common';
import { type OfficeSwitchItem, type OfficeSwitchesApi } from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** OfficeSwitchesApi against your API (SIMS). OfficeSwitchItem's fields are in packages/contracts/src/items/switch.ts. */
@Injectable()
export class SimsOfficeSwitchesClient implements OfficeSwitchesApi {
  /**
   * Sends: no body. JWT: forward RequestContext.token().
   * Expects: OfficeSwitchItem[] — every office switch the caller may see, each with all its ports and what they're
   *   plugged into. Office switches have no room.
   */
  async list(): Promise<OfficeSwitchItem[]> {
    return SIMS_API_CALL(); // SIMS list office switches
  }
}

import { Injectable } from '@nestjs/common';
import { type DeviceItem, type DevicesApi } from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** DevicesApi against your API (SIMS). DeviceItem's fields are in packages/contracts/src/items/device.ts. */
@Injectable()
export class SimsDevicesClient implements DevicesApi {
  /**
   * Sends: no body. JWT: forward RequestContext.token().
   * Expects: DeviceItem[] — devices the caller may see with no port plugged into an office switch.
   *   SimBox drops the racked ones itself.
   */
  async listNotOnOfficeSwitch(): Promise<DeviceItem[]> {
    return SIMS_API_CALL(); // SIMS devices not on an office switch
  }
}

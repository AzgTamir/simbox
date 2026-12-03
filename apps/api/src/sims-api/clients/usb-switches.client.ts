import { Injectable } from '@nestjs/common';
import { type UsbPortItem, type UsbSwitchItem, type UsbSwitchesApi } from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** UsbSwitchesApi against your API (SIMS). UsbSwitchItem and UsbPortItem are in packages/contracts/src/items/usb-switch.ts. */
@Injectable()
export class SimsUsbSwitchesClient implements UsbSwitchesApi {
  /**
   * Calls: GET /switches/usb. Sends: no body. JWT: forward RequestContext.token().
   * Expects: UsbSwitchItem[] — { id, name, ip, type, creator } for every USB switch the caller may see.
   */
  async list(): Promise<UsbSwitchItem[]> {
    return SIMS_API_CALL(); // SIMS GET /switches/usb
  }

  /**
   * Calls: GET /switches/usb/{usbSwitchId}/ports. Sends: no body. JWT: forward RequestContext.token().
   * Expects: UsbPortItem[] — one JSON per port, passed on as SIMS sends it. A port has `attachments` only when
   *   something is plugged in: the list of every USB device on it. Unknown id → pass SIMS's 404 through.
   */
  async ports(_usbSwitchId: string): Promise<UsbPortItem[]> {
    return SIMS_API_CALL(); // SIMS GET /switches/usb/{usbSwitchId}/ports
  }
}

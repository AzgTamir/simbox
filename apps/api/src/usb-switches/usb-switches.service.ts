import { Inject, Injectable } from '@nestjs/common';
import { type UsbPortDto, type UsbSwitchDto, type UsbSwitchesApi } from '@simbox/contracts';
import { SIMS } from '../sims-api/sims-api.tokens';
import { toUsbPort } from './usb-port.mapper';

/** USB switches have no room and never go in a rack. They live on their own page, read straight from SIMS. */
@Injectable()
export class UsbSwitchesService {
  constructor(@Inject(SIMS.UsbSwitches) private readonly usbSwitches: UsbSwitchesApi) {}

  /** Every USB switch the caller may see, by name. */
  async list(): Promise<UsbSwitchDto[]> {
    const all = await this.usbSwitches.list();
    return all
      .map(({ id, name, ip, type, creator }) => ({ id, name, ip, type, creator }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  /** One USB switch's ports, in SIMS's order, each with every USB device plugged into it. */
  async ports(usbSwitchId: string): Promise<UsbPortDto[]> {
    return (await this.usbSwitches.ports(usbSwitchId)).map(toUsbPort);
  }
}

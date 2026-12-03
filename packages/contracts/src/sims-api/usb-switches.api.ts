import { type UsbPortItem, type UsbSwitchItem } from '../items';

export interface UsbSwitchesApi {
  /** SIMS `GET /switches/usb`: every USB switch the caller may see. */
  list(): Promise<UsbSwitchItem[]>;
  /** SIMS `GET /switches/usb/{usbSwitchId}/ports`: every USB port of one USB switch. Unknown id → 404. */
  ports(usbSwitchId: string): Promise<UsbPortItem[]>;
}

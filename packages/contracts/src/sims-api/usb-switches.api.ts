import { type UsbPortItem, type UsbSwitchItem } from '../items';

export interface UsbSwitchesApi {
  /** SIMS `GET /switches/usb`. */
  list(): Promise<UsbSwitchItem[]>;
  /** SIMS `GET /switches/usb/{usbSwitchId}/ports`. Unknown id → 404. */
  ports(usbSwitchId: string): Promise<UsbPortItem[]>;
}

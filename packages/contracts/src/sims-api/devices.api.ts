import { type DeviceItem } from '../items';

export interface DevicesApi {
  /** Visible devices that aren't plugged into an office switch. SimBox removes the racked ones. */
  listNotOnOfficeSwitch(): Promise<DeviceItem[]>;
}

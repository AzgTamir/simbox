import { type DeviceItem } from '../items';

export interface DevicesApi {
  /** Devices you can see that aren't plugged into an office switch. SimBox removes the racked ones. */
  listNotOnOfficeSwitch(): Promise<DeviceItem[]>;
}

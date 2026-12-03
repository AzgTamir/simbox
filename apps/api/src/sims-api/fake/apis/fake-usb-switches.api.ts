import { Injectable } from '@nestjs/common';
import { type UsbPortItem, type UsbSwitchItem, type UsbSwitchesApi } from '@simbox/contracts';
import { FakeErrors } from '../fake-errors';
import { FakeSimsStore } from '../fake-sims-store';
import { copy } from '../fake-util';

/** USB switches belong to no project, so the fake never hides them. */
@Injectable()
export class FakeUsbSwitchesApi implements UsbSwitchesApi {
  constructor(private readonly store: FakeSimsStore) {}

  async list(): Promise<UsbSwitchItem[]> {
    this.store.currentUser();
    return copy(this.store.data.usbSwitches);
  }

  async ports(usbSwitchId: string): Promise<UsbPortItem[]> {
    this.store.currentUser();
    const ports = this.store.data.usbPorts[usbSwitchId];
    if (!ports) throw FakeErrors.notFound();
    return copy(ports);
  }
}

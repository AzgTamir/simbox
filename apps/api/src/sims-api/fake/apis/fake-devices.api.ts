import { Injectable } from '@nestjs/common';
import { type DeviceItem, type DevicesApi, ObjectKind } from '@simbox/contracts';
import { isVisible } from '../fake-access';
import { FakeSimsStore } from '../fake-sims-store';
import { copy } from '../fake-util';

@Injectable()
export class FakeDevicesApi implements DevicesApi {
  constructor(private readonly store: FakeSimsStore) {}

  async listNotOnOfficeSwitch(): Promise<DeviceItem[]> {
    const user = this.store.currentUser();
    const free = this.store.data.devices.filter(
      (d) => isVisible(user, d) && !d.ports.some((p) => p.switchPort?.switchKind === ObjectKind.OfficeSwitch),
    );
    return copy(free);
  }
}

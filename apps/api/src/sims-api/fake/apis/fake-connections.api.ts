import { Injectable } from '@nestjs/common';
import { type ConnectionsApi, ObjectKind, type PortLink } from '@simbox/contracts';
import { FakeErrors } from '../fake-errors';
import { assertCanEdit, requireKnown } from '../fake-guards';
import { plug, unplugDevicePort } from '../fake-links';
import { FakeSimsStore } from '../fake-sims-store';
import { today } from '../fake-util';

@Injectable()
export class FakeConnectionsApi implements ConnectionsApi {
  constructor(private readonly store: FakeSimsStore) {}

  /** Both ends at once; networkId (when sent) goes on the device port. */
  async connect(link: PortLink): Promise<void> {
    const user = this.store.currentUser();
    const { device, port, sw, swPort } = this.resolve(link);
    assertCanEdit(user, device);
    if (port.switchPort)
      throw FakeErrors.conflict('PORT_IN_USE', `${port.name} on ${device.name} is already connected.`);
    if (swPort.link)
      throw FakeErrors.conflict('PORT_IN_USE', `Port ${swPort.portNumber} on ${sw.name} is already in use.`);
    if (link.networkId !== undefined) {
      requireKnown('networkId', [link.networkId], this.store.data.networks);
      port.networkId = link.networkId;
    }
    plug(device, port, sw, swPort, user.userName, today());
  }

  async disconnect(link: PortLink): Promise<void> {
    const user = this.store.currentUser();
    const { device, port } = this.resolve(link);
    assertCanEdit(user, device);
    const at = port.switchPort;
    const same =
      at &&
      at.switchKind === link.switchKind &&
      at.switchId === link.switchId &&
      at.portNumber === link.switchPortNumber;
    if (!same)
      throw FakeErrors.conflict('NOT_CONNECTED', "That cable isn't there any more. Refresh to see the latest.");
    unplugDevicePort(this.store.data, port);
  }

  private resolve(link: PortLink) {
    const device = this.store.get(ObjectKind.Device, link.deviceId);
    const sw = this.store.get(link.switchKind, link.switchId);
    const port = device.ports.find((p) => p.portNumber === link.devicePortNumber);
    const swPort = sw.ports.find((p) => p.portNumber === link.switchPortNumber);
    if (!port || !swPort) throw FakeErrors.notFound();
    return { device, port, sw, swPort };
  }
}

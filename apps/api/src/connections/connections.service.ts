import { Inject, Injectable } from '@nestjs/common';
import { type ConnectionsApi, ObjectKind, type PortLink, SimBoxMessages, type SimsUser } from '@simbox/contracts';
import { Errors } from '../common/errors';
import { ItemLoader } from '../core/item-loader.service';
import { ItemEditCheck } from '../items/item-edit.check';
import { SIMS } from '../sims-api/sims-api.tokens';
import { ConnectOptionsService, isOffered } from './connect-options.service';

/** Cables a device port to a switch port, or unplugs it. You must be able to change the device. */
@Injectable()
export class ConnectionsService {
  constructor(
    @Inject(SIMS.Connections) private readonly connections: ConnectionsApi,
    private readonly loader: ItemLoader,
    private readonly check: ItemEditCheck,
    private readonly options: ConnectOptionsService,
  ) {}

  async connect(user: SimsUser, link: PortLink): Promise<void> {
    const device = await this.loader.full(ObjectKind.Device, link.deviceId);
    this.check.assertCanEdit(user, device);
    if (!device.ports.some((p) => p.portNumber === link.devicePortNumber)) {
      throw Errors.invalid('devicePortNumber', 'That port no longer exists.');
    }
    const offered = await this.options.forDevice(device);
    if (!isOffered(offered, link.switchId, link.switchPortNumber)) throw Errors.ruleBlocked(SimBoxMessages.notAllowed);
    await this.connections.connect(link);
  }

  async disconnect(user: SimsUser, link: PortLink): Promise<void> {
    const device = await this.loader.full(ObjectKind.Device, link.deviceId);
    this.check.assertCanEdit(user, device);
    await this.connections.disconnect(link);
  }
}

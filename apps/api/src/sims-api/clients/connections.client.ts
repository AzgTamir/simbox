import { Injectable } from '@nestjs/common';
import { type ConnectionsApi, type PortLink } from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** ConnectionsApi against your API (SIMS). */
@Injectable()
export class SimsConnectionsClient implements ConnectionsApi {
  /**
   * Sends: PortLink { deviceId, devicePortNumber, switchKind (officeSwitch | dcSwitch), switchId, switchPortNumber,
   *   networkId? (sets DevicePort.Network) }. JWT: forward RequestContext.token().
   * Expects: nothing (2xx). SIMS sets both ends (DevicePort.officeSwitchPort / dcSwitchPort, ConnectedTime, Creator).
   *   Port already taken: SIMS's 409 with its own message.
   */
  async connect(link: PortLink): Promise<void> {
    return SIMS_API_CALL(); // SIMS plug a device port into a switch port
  }

  /**
   * Sends: the same PortLink (networkId ignored). JWT: forward RequestContext.token().
   * Expects: nothing (2xx). SIMS clears both ends.
   */
  async disconnect(link: PortLink): Promise<void> {
    return SIMS_API_CALL(); // SIMS unplug a device port from its switch port
  }
}

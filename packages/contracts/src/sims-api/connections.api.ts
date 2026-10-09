import { type ObjectKind } from '../enums';

/** One cable: a device port to a switch port. */
export interface PortLink {
  deviceId: string;
  devicePortNumber: number;
  switchKind: ObjectKind.OfficeSwitch | ObjectKind.DcSwitch;
  switchId: string;
  switchPortNumber: number;
  /** Connect only: sets DevicePort.Network. */
  networkId?: string | null;
}

export interface ConnectionsApi {
  connect(link: PortLink): Promise<void>;
  disconnect(link: PortLink): Promise<void>;
}

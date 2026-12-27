import { type ObjectKind, type PortLayout } from '../enums';
import { type CustomField } from './item';

/** The switch port a device port is plugged into. */
export interface SwitchPortRef {
  switchKind: ObjectKind.OfficeSwitch | ObjectKind.DcSwitch;
  switchId: string;
  portNumber: number;
}

export interface DevicePort {
  portNumber: number;
  name: string;
  networkId: string | null;
  macAnnotation: string | null;
  creator: string | null;
  connectedTime: string | null;
  switchPort: SwitchPortRef | null;
}

export interface OutletRef {
  pduId: string;
  outletNumber: number;
}

/** At most one per device. */
export interface SerialRef {
  serialSwitchId: string;
  portNumber: number;
  speed: number;
}

export interface DeviceItem {
  kind: ObjectKind.Device;
  id: string;
  name: string;
  description: string;
  mandalabId: number | null;
  projectId: string | null;
  /** The owner. */
  creator: string | null;
  claimedTime: string | null;
  isPrivate: boolean;
  centerIds: string[];
  tagIds: string[];
  hardwareModelId: string | null;
  /** Null = the hardware model's layout. */
  portLayout: PortLayout | null;
  customFields: CustomField[];
  ports: DevicePort[];
  outlets: OutletRef[];
  serial: SerialRef | null;
}

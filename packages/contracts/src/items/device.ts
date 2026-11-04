import { type ObjectKind, type PortLayout } from '../enums';
import { type CustomField } from './item';

/** The switch port a device port is plugged into (DevicePort.officeSwitchPort / dcSwitchPort). */
export interface SwitchPortRef {
  switchKind: ObjectKind.OfficeSwitch | ObjectKind.DcSwitch;
  switchId: string;
  portNumber: number;
}

/** SIMS DevicePort. */
export interface DevicePort {
  portNumber: number;
  name: string;
  networkId: string | null;
  macAnnotation: string | null;
  creator: string | null;
  connectedTime: string | null;
  switchPort: SwitchPortRef | null;
}

/** SIMS Outlet, seen from the device. */
export interface OutletRef {
  pduId: string;
  outletNumber: number;
}

/** SIMS SerialSwitchPort, seen from the device. At most one per device. */
export interface SerialRef {
  serialSwitchId: string;
  portNumber: number;
  speed: number;
}

/** SIMS Device. */
export interface DeviceItem {
  kind: ObjectKind.Device;
  id: string;
  name: string;
  description: string;
  mandalabId: number | null;
  projectId: string | null;
  /** Device.Creator: the owner. */
  creator: string | null;
  claimedTime: string | null;
  /** Only the owner may release it from its project. SimBox ignores it otherwise. */
  isPrivate: boolean;
  centerIds: string[];
  tagIds: string[];
  /** Added by your migration. */
  hardwareModelId: string | null;
  /** This device's own port layout; null = the one of its hardware model. */
  portLayout: PortLayout | null;
  /** Extra fields added to this device in SIMS. */
  customFields: CustomField[];
  ports: DevicePort[];
  outlets: OutletRef[];
  serial: SerialRef | null;
}

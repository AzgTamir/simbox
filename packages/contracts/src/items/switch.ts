import { type ObjectKind, type PortType } from '../enums';
import { type CustomField } from './item';

/** What a switch port is plugged into. `devicePortNumber` is null on serial ports (the device's console). */
export interface SwitchPortLink {
  deviceId: string;
  devicePortNumber: number | null;
}

/** OfficeSwitchPort / DcSwitchPort / SerialSwitchPort with the stored `portNumber` from your migration. */
export interface SwitchPort {
  portNumber: number;
  type: PortType;
  link: SwitchPortLink | null;
  /** Serial ports only: serialSwitchSpeed. */
  speed: number | null;
}

interface SwitchBase {
  id: string;
  name: string;
  description: string;
  mandalabId: number | null;
  /** Added by your migration. */
  hardwareModelId: string | null;
  /** Switches carry tags like devices (your migration adds the join if missing). */
  tagIds: string[];
  /** Extra fields added to this switch in SIMS. */
  customFields: CustomField[];
  /** All ports exist from creation, numbered 1…N. */
  ports: SwitchPort[];
}

/** SIMS OfficeSwitch. Has no room and never goes in a rack. */
export interface OfficeSwitchItem extends SwitchBase {
  kind: ObjectKind.OfficeSwitch;
  type: string;
  ip: string;
  mac: string;
  owner: string | null;
  centerIds: string[];
}

/** SIMS DeviceSwitch. */
export interface DcSwitchItem extends SwitchBase {
  kind: ObjectKind.DcSwitch;
  type: string;
  ip: string;
  zoneId: string | null;
}

/** SIMS serialSwitch. `name` is its Hostname. */
export interface SerialSwitchItem extends SwitchBase {
  kind: ObjectKind.SerialSwitch;
  type: string;
  zoneId: string | null;
}

export type SwitchItem = OfficeSwitchItem | DcSwitchItem | SerialSwitchItem;

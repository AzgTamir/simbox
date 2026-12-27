import { type ObjectKind, type PortType } from '../enums';
import { type CustomField } from './item';

/** `devicePortNumber` is null on serial ports (the device's console). */
export interface SwitchPortLink {
  deviceId: string;
  devicePortNumber: number | null;
}

export interface SwitchPort {
  portNumber: number;
  type: PortType;
  link: SwitchPortLink | null;
  /** Serial ports only. */
  speed: number | null;
}

interface SwitchBase {
  id: string;
  name: string;
  description: string;
  mandalabId: number | null;
  hardwareModelId: string | null;
  tagIds: string[];
  customFields: CustomField[];
  /** All ports exist from creation, numbered 1…N. */
  ports: SwitchPort[];
}

/** Has no room and never goes in a rack. */
export interface OfficeSwitchItem extends SwitchBase {
  kind: ObjectKind.OfficeSwitch;
  type: string;
  ip: string;
  mac: string;
  owner: string | null;
  centerIds: string[];
}

export interface DcSwitchItem extends SwitchBase {
  kind: ObjectKind.DcSwitch;
  type: string;
  ip: string;
  zoneId: string | null;
}

/** `name` is the switch's hostname. */
export interface SerialSwitchItem extends SwitchBase {
  kind: ObjectKind.SerialSwitch;
  type: string;
  zoneId: string | null;
}

export type SwitchItem = OfficeSwitchItem | DcSwitchItem | SerialSwitchItem;

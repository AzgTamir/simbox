import { type ObjectKind, type PortType } from '../enums';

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
  /** All ports exist from creation, numbered 1…N. */
  ports: SwitchPort[];
}

/** SIMS OfficeSwitch. Lives in an office or storage room, never in a rack. */
export interface OfficeSwitchItem extends SwitchBase {
  kind: ObjectKind.OfficeSwitch;
  type: string;
  ip: string;
  mac: string;
  owner: string | null;
  centerIds: string[];
  /** Added by your migration. */
  roomId: string | null;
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

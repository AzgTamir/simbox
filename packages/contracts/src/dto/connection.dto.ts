import { type ObjectKind, type PortType } from '../enums';

export interface ConnectOptionSwitch {
  id: string;
  kind: ObjectKind.OfficeSwitch | ObjectKind.DcSwitch;
  name: string;
  roomName: string | null;
  freePorts: { portNumber: number; type: PortType }[];
}

/** Switches a device port may connect to: same room only; a floating device only to office switches. */
export interface ConnectOptionsDto {
  switches: ConnectOptionSwitch[];
  /** Plain words for the form, e.g. why only office switches are listed. */
  note: string;
}

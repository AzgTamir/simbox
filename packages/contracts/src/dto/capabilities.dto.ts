import { type RoomType } from '../enums';

/** What the signed-in user may do, worked out from SIMS `me` + creation-rules.config.ts. The UI renders only these. */
export interface CapabilitiesDto {
  create: {
    site: boolean;
    roomTypes: RoomType[];
    rack: boolean;
    officeSwitch: boolean;
    dcSwitch: boolean;
    serialSwitch: boolean;
    pdu: boolean;
    device: boolean;
    hardwareModel: boolean;
    rackSpace: boolean;
  };
  /** Projects you may create devices in or move devices to. */
  deviceProjectIds: string[];
  /** Projects whose Permissions page you manage. */
  accessProjectIds: string[];
  /** Rooms, racks and rack space setup (the Admin page). */
  labSetup: boolean;
}

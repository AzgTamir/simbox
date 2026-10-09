import { type OfficeMoveMode } from '../enums';
import { type OfficeSwitchItem } from '../items';

export interface CreateOfficeSwitch {
  name: string;
  description: string;
  roomId: string;
  hardwareModelId: string | null;
  /** All ports are created with the switch. */
  portCount: number;
  ip: string;
  mac: string;
  centerIds: string[];
  tagIds: string[];
}

/** Edit form for any switch or PDU. Only the fields that are set change. */
export interface UpdateSwitch {
  name?: string;
  description?: string;
  centerIds?: string[];
  tagIds?: string[];
  hardwareModelId?: string | null;
}

export interface OfficeSwitchesApi {
  listByRoom(roomId: string): Promise<OfficeSwitchItem[]>;
  /** Records the caller as Owner. */
  create(input: CreateOfficeSwitch): Promise<OfficeSwitchItem>;
  update(id: string, patch: UpdateSwitch): Promise<OfficeSwitchItem>;
  moveToRoom(id: string, roomId: string, mode: OfficeMoveMode): Promise<void>;
  disconnectAll(id: string): Promise<void>;
}

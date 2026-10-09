import { type OfficeMoveMode, type RackFace } from '../enums';

export interface CreateOfficeSwitchRequest {
  name: string;
  roomId: string;
  hardwareModelId: string | null;
  /** When there is no model. */
  portCount?: number;
  ip: string;
  mac: string;
  description: string;
  centerIds: string[];
  tagIds: string[];
}

export interface MoveOfficeSwitchRequest {
  roomId: string;
  mode: OfficeMoveMode;
}

/** DC switch, serial switch or PDU (kind is in the path). Optionally placed in a rack right away. */
export interface CreateInfrastructureRequest {
  name: string;
  description: string;
  hardwareModelId: string | null;
  /** Switches, when there is no model. */
  portCount?: number;
  /** PDUs, when there is no model. */
  outletCount?: number;
  /** DC switches. */
  ip?: string;
  placement: { rackId: string; uPosition: number | null; face: RackFace } | null;
}

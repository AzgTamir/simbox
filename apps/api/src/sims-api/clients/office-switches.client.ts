import { Injectable } from '@nestjs/common';
import {
  type CreateOfficeSwitch,
  type OfficeMoveMode,
  type OfficeSwitchItem,
  type OfficeSwitchesApi,
  type UpdateSwitch,
} from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** OfficeSwitchesApi against your API (SIMS). OfficeSwitchItem's fields are in packages/contracts/src/items/switch.ts. */
@Injectable()
export class SimsOfficeSwitchesClient implements OfficeSwitchesApi {
  /**
   * Sends: roomId (OfficeSwitch.roomId, added by your migration). JWT: forward RequestContext.token().
   * Expects: OfficeSwitchItem[] in that room, each with all its ports and what they're plugged into.
   */
  async listByRoom(roomId: string): Promise<OfficeSwitchItem[]> {
    return SIMS_API_CALL(); // SIMS office switches in a room
  }

  /**
   * Sends: CreateOfficeSwitch { name, description, roomId, hardwareModelId | null, portCount (ports 1…N), ip, mac,
   *   centerIds, tagIds }. JWT: forward RequestContext.token(). SIMS records the caller as Owner.
   * Expects: the new OfficeSwitchItem.
   */
  async create(input: CreateOfficeSwitch): Promise<OfficeSwitchItem> {
    return SIMS_API_CALL(); // SIMS create office switch (+ its ports)
  }

  /**
   * Sends: id + UpdateSwitch { name?, description?, centerIds?, tagIds?, hardwareModelId? }.
   *   JWT: forward RequestContext.token().
   * Expects: the updated OfficeSwitchItem.
   */
  async update(id: string, patch: UpdateSwitch): Promise<OfficeSwitchItem> {
    return SIMS_API_CALL(); // SIMS update office switch
  }

  /**
   * Sends: id, roomId (target room) and mode: 'withDevices' (cables stay) | 'disconnectFirst' (SIMS unplugs every
   *   port first). JWT: forward RequestContext.token().
   * Expects: nothing (2xx).
   */
  async moveToRoom(id: string, roomId: string, mode: OfficeMoveMode): Promise<void> {
    return SIMS_API_CALL(); // SIMS move office switch to another room
  }

  /**
   * Sends: id. JWT: forward RequestContext.token().
   * Expects: nothing (2xx). Every port is unplugged on both ends.
   */
  async disconnectAll(id: string): Promise<void> {
    return SIMS_API_CALL(); // SIMS unplug everything from an office switch
  }
}

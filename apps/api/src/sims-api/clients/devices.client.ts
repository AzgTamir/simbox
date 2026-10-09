import { Injectable } from '@nestjs/common';
import {
  type BulkDevicePatch,
  type BulkResult,
  type CreateDevice,
  type DeviceItem,
  type DevicesApi,
  type UpdateDevice,
} from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** DevicesApi against your API (SIMS). DeviceItem's fields are in packages/contracts/src/items/device.ts. */
@Injectable()
export class SimsDevicesClient implements DevicesApi {
  /**
   * Sends: CreateDevice { name, description, projectId | null, centerIds, tagIds, hardwareModelId | null,
   *   portCount (SIMS creates ports 1…N) }. JWT: forward RequestContext.token(). SIMS records the caller as Creator.
   * Expects: the new DeviceItem. Not allowed: SIMS's 403 with its own message.
   */
  async create(input: CreateDevice): Promise<DeviceItem> {
    return SIMS_API_CALL(); // SIMS create device (+ its ports)
  }

  /**
   * Sends: id + UpdateDevice { name?, description?, projectId?, centerIds?, tagIds?, hardwareModelId? } — only set
   *   fields change. JWT: forward RequestContext.token().
   * Expects: the updated DeviceItem. A private device's project changed by someone other than its Creator:
   *   SIMS's 403 PRIVATE_DEVICE "Only the owner can release a private device from its project." passes through.
   */
  async update(id: string, patch: UpdateDevice): Promise<DeviceItem> {
    return SIMS_API_CALL(); // SIMS update device
  }

  /**
   * Sends: ids + BulkDevicePatch { addTagIds? (added to each device's tags), centerIds?, projectId?, description?,
   *   hardwareModelId? (these replace when set) }. JWT: forward RequestContext.token().
   * Expects: BulkResult { updated: string[] (ids), failed: { id, message }[] }. If SIMS has no bulk call,
   *   call update() per id and collect each refusal into `failed`.
   */
  async bulkUpdate(ids: string[], patch: BulkDevicePatch): Promise<BulkResult> {
    return SIMS_API_CALL(); // SIMS bulk update devices
  }

  /**
   * Sends: no body. JWT: forward RequestContext.token().
   * Expects: DeviceItem[] — devices the caller may see with no port plugged into an office switch.
   *   SimBox drops the racked ones itself.
   */
  async listNotOnOfficeSwitch(): Promise<DeviceItem[]> {
    return SIMS_API_CALL(); // SIMS devices not on an office switch
  }
}

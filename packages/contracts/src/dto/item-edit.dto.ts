import { type BulkDevicePatch, type UpdateDevice } from '../sims-api';

/**
 * Edit form for a device, switch or PDU. Only the fields that are set change. `projectId` is for devices.
 * Same fields SIMS takes, so it is one type, not two copies.
 */
export type UpdateItemRequest = UpdateDevice;

/** From a hardware model (ports + default description come from it) or from scratch. */
export interface CreateDeviceRequest {
  name: string;
  projectId: string | null;
  centerIds: string[];
  tagIds: string[];
  description: string;
  hardwareModelId: string | null;
  /** From scratch only. */
  portCount?: number;
}

export interface BulkEditRequest {
  ids: string[];
  patch: BulkDevicePatch;
}

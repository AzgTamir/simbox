import { type BulkDevicePatch } from '../sims-api';

/** Edit form for a device, switch or PDU. Only the fields that are set change. `projectId` is for devices. */
export interface UpdateItemRequest {
  name?: string;
  description?: string;
  projectId?: string | null;
  centerIds?: string[];
  tagIds?: string[];
  hardwareModelId?: string | null;
}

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

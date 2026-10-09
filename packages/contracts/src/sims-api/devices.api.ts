import { type DeviceItem } from '../items';

export interface CreateDevice {
  name: string;
  description: string;
  projectId: string | null;
  centerIds: string[];
  tagIds: string[];
  hardwareModelId: string | null;
  /** Ports numbered 1…N are created with the device. */
  portCount: number;
}

/** Only the fields that are set change. */
export interface UpdateDevice {
  name?: string;
  description?: string;
  projectId?: string | null;
  centerIds?: string[];
  tagIds?: string[];
  hardwareModelId?: string | null;
}

/** Bulk edit: `addTagIds` adds to each device's tags; the rest replace when set. */
export interface BulkDevicePatch {
  addTagIds?: string[];
  centerIds?: string[];
  projectId?: string | null;
  description?: string;
  hardwareModelId?: string | null;
}

export interface BulkResult {
  updated: string[];
  failed: { id: string; message: string }[];
}

export interface DevicesApi {
  create(input: CreateDevice): Promise<DeviceItem>;
  update(id: string, patch: UpdateDevice): Promise<DeviceItem>;
  bulkUpdate(ids: string[], patch: BulkDevicePatch): Promise<BulkResult>;
  /** Devices you can see that aren't plugged into an office switch. SimBox removes the racked ones. */
  listNotOnOfficeSwitch(): Promise<DeviceItem[]>;
}

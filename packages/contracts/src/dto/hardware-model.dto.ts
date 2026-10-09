import { type ObjectKind } from '../enums';

export interface HardwareModelDto {
  id: string;
  manufacturer: string;
  model: string;
  /** What the model is for. */
  kind: ObjectKind;
  /** 0 = a 0U side mount. */
  uHeight: number;
  isFullDepth: boolean;
  /** Copied to new items as their default description. */
  description: string | null;
  /** Ports numbered 1…N are created with the item. */
  portCount: number | null;
  /** PDUs only. */
  outletCount: number | null;
  /** SIMS items that use this model. */
  inUse: number;
}

export type CreateHardwareModelRequest = Omit<HardwareModelDto, 'id' | 'inUse'>;
export type UpdateHardwareModelRequest = Partial<CreateHardwareModelRequest>;

import { type ObjectKind, type PortLayout } from '../enums';

export interface HardwareModelDto {
  id: string;
  manufacturer: string;
  model: string;
  /** What the model is for. */
  kind: ObjectKind;
  /** 0 = a 0U side mount. */
  uHeight: number;
  isFullDepth: boolean;
  description: string | null;
  portCount: number | null;
  /** How a panel of this model's ports (or outlets) is drawn. */
  portLayout: PortLayout;
  /** PDUs only. */
  outletCount: number | null;
  /** SIMS items that use this model. */
  inUse: number;
}

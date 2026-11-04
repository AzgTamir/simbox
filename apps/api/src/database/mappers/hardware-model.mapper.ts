import { type HardwareModelDto } from '@simbox/contracts';
import { type HardwareModel } from '../entities';

export const toHardwareModelDto = (m: HardwareModel, inUse: number): HardwareModelDto => ({
  id: m.id,
  manufacturer: m.manufacturer,
  model: m.model,
  kind: m.kind,
  uHeight: m.uHeight,
  isFullDepth: m.isFullDepth,
  description: m.description,
  portCount: m.portCount,
  portLayout: m.portLayout,
  outletCount: m.outletCount,
  inUse,
});

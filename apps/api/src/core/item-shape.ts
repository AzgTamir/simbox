import { type HardwareModel } from '../database/entities';

/** Height from the hardware model, else the kind's default. */
export const heightOf = (model: HardwareModel | null | undefined, defaultHeight: number): number =>
  model ? model.uHeight : defaultHeight;

/** No model (or a hidden item): assume full depth, so nothing is ever placed behind it by mistake. */
export const isFullDepthOf = (model: HardwareModel | null | undefined): boolean => (model ? model.isFullDepth : true);

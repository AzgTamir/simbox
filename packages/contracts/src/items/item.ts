import { type ObjectKind } from '../enums';
import { type DeviceItem } from './device';
import { type PduItem } from './pdu';
import { type SwitchItem } from './switch';

/**
 * An extra field someone added to one instance in SIMS. Names differ from item to item, so the UI shows whatever
 * comes, in order.
 */
export interface CustomField {
  name: string;
  value: string | number | boolean | null;
}

export type Item = DeviceItem | SwitchItem | PduItem;

/** What a rack box, a search row or a port's far end needs. */
export interface ItemSummary {
  id: string;
  kind: ObjectKind;
  name: string;
  hardwareModelId: string | null;
}

export const summarize = (item: Item): ItemSummary => ({
  id: item.id,
  kind: item.kind,
  name: item.name,
  hardwareModelId: item.hardwareModelId,
});

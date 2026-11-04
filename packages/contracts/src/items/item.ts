import { type ObjectKind } from '../enums';
import { type DeviceItem } from './device';
import { type PduItem } from './pdu';
import { type SwitchItem } from './switch';

/**
 * An extra field someone added to one instance in SIMS. Names differ from item to item, so the UI shows whatever
 * comes, in the order given: the name as the label, the value formatted by its type.
 */
export interface CustomField {
  name: string;
  value: string | number | boolean | null;
}

/** Anything SIMS stores that SimBox can show: devices, the three switch kinds and PDUs. */
export type Item = DeviceItem | SwitchItem | PduItem;

/** The smallest useful view of an item: what a rack box, a search row or a port's far end needs. */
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

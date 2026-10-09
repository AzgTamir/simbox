import { ObjectKind, Placement, RoomType } from '@simbox/contracts';

/** Words and rack colors per kind. A new kind is one line here plus one line in registry.tsx. */
const KINDS: Record<ObjectKind, { label: string }> = {
  [ObjectKind.Device]: { label: 'Device' },
  [ObjectKind.OfficeSwitch]: { label: 'Office switch' },
  [ObjectKind.DcSwitch]: { label: 'DC switch' },
  [ObjectKind.SerialSwitch]: { label: 'Serial switch' },
  [ObjectKind.Pdu]: { label: 'PDU' },
};

const isKnown = (k: string): k is ObjectKind => k in KINDS;

/** Unknown kinds still render, with their raw name. */
export const kindLabel = (k: ObjectKind | string): string => (isKnown(k) ? KINDS[k].label : k);

/** CSS class that colors an item by kind (k-device, k-pdu, …). */
export const kindClass = (k: ObjectKind | string): string => (isKnown(k) ? `k-${k}` : 'k-unknown');

export const ALL_KINDS = Object.values(ObjectKind);

export const placementLabel: Record<Placement, string> = {
  [Placement.Racked]: 'Racked',
  [Placement.Office]: 'Office',
  [Placement.Floating]: 'Floating',
  [Placement.Room]: 'In a room',
  [Placement.Unplaced]: 'Not placed',
};

export const roomTypeLabel: Record<RoomType, string> = {
  [RoomType.Office]: 'Office',
  [RoomType.Dc]: 'DC',
  [RoomType.Storage]: 'Storage',
};

/** Racks live in DC and storage rooms; office switches in office and storage rooms. */
export const roomHoldsRacks = (t: RoomType): boolean => t === RoomType.Dc || t === RoomType.Storage;
export const roomHoldsOfficeSwitches = (t: RoomType): boolean => t === RoomType.Office || t === RoomType.Storage;

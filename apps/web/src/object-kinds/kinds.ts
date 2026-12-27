import { ObjectKind, Placement } from '@simbox/contracts';
import { ownEntry } from '../ui/lookup';

/** A new kind needs one line here and one in registry.tsx. */
const KIND_LABELS: Record<ObjectKind, string> = {
  [ObjectKind.Device]: 'Device',
  [ObjectKind.OfficeSwitch]: 'Office switch',
  [ObjectKind.DcSwitch]: 'DC switch',
  [ObjectKind.SerialSwitch]: 'Serial switch',
  [ObjectKind.Pdu]: 'PDU',
};

/** A kind this build doesn't know shows its raw name. */
export const kindLabel = (kind: ObjectKind | string): string => ownEntry(KIND_LABELS, kind) ?? kind;

/** The CSS class that colors an item by kind (k-device, k-pdu, …). */
export const kindClass = (kind: ObjectKind | string): string =>
  ownEntry(KIND_LABELS, kind) ? `k-${kind}` : 'k-unknown';

export const ALL_KINDS = Object.values(ObjectKind);

export const placementLabel: Record<Placement, string> = {
  [Placement.Racked]: 'Racked',
  [Placement.Office]: 'Office',
  [Placement.Floating]: 'Floating',
  [Placement.Unplaced]: 'Not placed',
};

import { ObjectKind } from './enums';
import { type Ref } from './refs';

/** What SIMS returns when SimBox asks for items by id. */
export type Viewable<T> = { access: 'full'; data: T } | { access: 'restricted'; data: RestrictedItem };

/** A hidden item: enough to see that something is there and whose it is. No name, ports, IPs or annotations. */
export interface RestrictedItem {
  id: string;
  kind: ObjectKind;
  owner: string | null;
  centers: Ref[];
  /** Only tags on the allowed list in the SIMS backend config. */
  tags: Ref[];
}

export const isFull = <T>(v: Viewable<T>): v is { access: 'full'; data: T } => v.access === 'full';

/** Lab infrastructure everyone sees in full, whatever their SIMS permissions. */
export const PUBLIC_KINDS = [ObjectKind.DcSwitch, ObjectKind.SerialSwitch, ObjectKind.Pdu] as const;

export type PublicKind = (typeof PUBLIC_KINDS)[number];

export const isPublicKind = (kind: ObjectKind | string): kind is PublicKind =>
  (PUBLIC_KINDS as readonly string[]).includes(kind);

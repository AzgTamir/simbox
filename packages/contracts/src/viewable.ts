import { type ObjectKind } from './enums';
import { type Ref } from './refs';

/** What SIMS returns when SimBox asks for items by id (a rack's contents, a port's far end). */
export type Viewable<T> = { access: 'full'; data: T } | { access: 'restricted'; data: RestrictedItem };

/** A hidden item: enough to see that something is there and whose it is. No name, ports, IPs or annotations. */
export interface RestrictedItem {
  id: string;
  /** The item's real kind, not fixed to 'device'. */
  kind: ObjectKind;
  /** Device.Creator. */
  owner: string | null;
  centers: Ref[];
  /** Only tags on the allowed list in the SIMS backend config. */
  tags: Ref[];
}

export const isFull = <T>(v: Viewable<T>): v is { access: 'full'; data: T } => v.access === 'full';

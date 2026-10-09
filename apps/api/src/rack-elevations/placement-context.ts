import { type Item, type RackFace, type SimsUser, type Viewable } from '@simbox/contracts';
import { type SpaceRange } from '../access/rack-space.policy';

/** A place in a rack. `uPosition` is null on the 0U side strip. */
export interface PlacementSpot {
  rackId: string;
  uPosition: number | null;
  face: RackFace;
}

/** Something already in the target rack. `name` is null when it's hidden from you. */
export interface Occupant {
  objectId: string;
  uPosition: number | null;
  uHeight: number;
  face: RackFace;
  isFullDepth: boolean;
  name: string | null;
}

/**
 * Everything the placement rules look at, loaded once. Rules are pure functions of this,
 * so each one can be tested alone and new ones need no new queries.
 */
export interface PlacementContext {
  user: SimsUser;
  item: Viewable<Item>;
  /** Only meaningful when the item is visible. */
  canEdit: boolean;
  connectionCount: number;
  isFullDepth: boolean;
  /** U the item needs (0 for side mounts). */
  height: number;
  /** Where it is now; null when it isn't racked. */
  from: (PlacementSpot & { uHeight: number }) | null;
  /** Where it should go; null when it's being taken out. */
  to: PlacementSpot | null;
  toRack: { id: string; name: string; uHeight: number } | null;
  /** What is already in the target rack. */
  occupants: Occupant[];
  /** Rack space of the racks it leaves and enters. */
  spaces: SpaceRange[];
}

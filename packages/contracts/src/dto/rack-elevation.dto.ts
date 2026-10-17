import { type ObjectKind, type RackFace } from '../enums';

/** A spot in a rack. `uPosition` is null on the 0U side strip. */
export interface RackSpotDto {
  rackId: string;
  uPosition: number | null;
  face: RackFace;
}

/** One item placed in a rack. No row means the item isn't racked. */
export interface RackElevationDto {
  id: string;
  rackId: string;
  objectKind: ObjectKind;
  objectId: string;
  /** Lowest U the item covers. Null for 0U side mounts. */
  uPosition: number | null;
  uHeight: number;
  face: RackFace;
  /** Optimistic lock: send it back on move / take out. */
  version: number;
}

export interface PlaceItemRequest {
  objectKind: ObjectKind;
  objectId: string;
  rackId: string;
  uPosition: number | null;
  face: RackFace;
  /** Only for items without a hardware model. Default 1. */
  uHeight?: number;
}

/**
 * Ask whether an item could go to a spot, without changing anything. Same fields as PlaceItemRequest.
 * Works for an item that is not racked (a place) and for one that is (a move): the API looks up where it is now.
 */
export type ValidatePlacementRequest = PlaceItemRequest;

/**
 * The placement rules' answer for one spot. `reason` is the RuleMessages text to show as is.
 * `same` is true when the item already sits exactly there (not an error, just nothing to do).
 */
export type PlacementValidationDto = { ok: true } | { ok: false; same: boolean; reason: string };

export interface MoveItemRequest {
  rackId: string;
  uPosition: number | null;
  face: RackFace;
  version: number;
}

import { type ObjectKind, type RackFace } from '../enums';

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

export interface MoveItemRequest {
  rackId: string;
  uPosition: number | null;
  face: RackFace;
  version: number;
}

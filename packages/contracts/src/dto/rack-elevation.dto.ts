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
}

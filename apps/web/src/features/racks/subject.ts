import {
  type FloatingDeviceDto,
  type ItemDetailDto,
  ObjectKind,
  type PlaceItemRequest,
  type RackElevationDto,
  type RackFace,
  type RackViewItem,
} from '@simbox/contracts';

/** Something that can go in a rack, with what the placement rules need to know about it. */
export interface PlaceSubject {
  kind: ObjectKind;
  id: string;
  name: string;
  /** Height in U. 0 = a side-strip mount. */
  h: number;
  isFullDepth: boolean;
  connectionCount: number;
  hardwareModelId: string | null;
  /** Where it is now. Null when it isn't racked. */
  from: RackElevationDto | null;
  /** "Haifa Lab · DC-1 · R01 · U33", for the Move dialog. */
  where?: string;
}

/** A rack spot. `uPosition` is null on the side strip. */
export interface PlaceTarget {
  rackId: string;
  rackName: string;
  uPosition: number | null;
  face: RackFace;
}

/** The body for "put this item there" and for "could it go there?": both take the same fields. */
export const placeItemBody = (
  s: PlaceSubject,
  spot: Pick<PlaceTarget, 'rackId' | 'uPosition' | 'face'>,
): PlaceItemRequest => ({
  objectKind: s.kind,
  objectId: s.id,
  rackId: spot.rackId,
  uPosition: spot.uPosition,
  face: spot.face,
  // Only items without a hardware model send their height. (`|| 1` is a display fallback; the API is authoritative.)
  ...(s.hardwareModelId ? {} : { uHeight: s.h || 1 }),
});

export const subjectFromDetail = (d: ItemDetailDto): PlaceSubject => ({
  kind: d.item.kind,
  id: d.item.id,
  name: d.item.name,
  h: d.uHeight,
  isFullDepth: d.isFullDepth,
  connectionCount: d.connectionCount,
  hardwareModelId: d.item.hardwareModelId,
  from: d.placement.elevation,
  where: d.placement.where,
});

/** Null for restricted items: they can't be moved. */
export function subjectFromRackItem(v: RackViewItem): PlaceSubject | null {
  if (v.item.access !== 'full') return null;
  return {
    kind: v.item.data.kind,
    id: v.item.data.id,
    name: v.item.data.name,
    h: v.elevation.uHeight,
    isFullDepth: v.isFullDepth,
    connectionCount: v.connectionCount,
    hardwareModelId: v.item.data.hardwareModelId,
    from: v.elevation,
  };
}

/** Floating devices have no connections. Depth comes from the model when it's known. */
export const subjectFromFloating = (d: FloatingDeviceDto, isFullDepth: boolean): PlaceSubject => ({
  kind: ObjectKind.Device,
  id: d.id,
  name: d.name,
  h: d.uHeight,
  isFullDepth,
  connectionCount: 0,
  hardwareModelId: d.hardwareModelId,
  from: null,
});

import { type ItemDetailDto, ObjectKind, RackFace, rangeLabel } from '@simbox/contracts';
import { type PlaceSubject, type PlaceTarget } from './subject';

/** "sim-atlas-03 moved to R01 U32.", "pdu-a moved to R01 side strip.", or the taken-out message. */
export function placeMessage(s: Pick<PlaceSubject, 'kind' | 'name' | 'h'>, to: PlaceTarget | null): string {
  if (!to) {
    return s.kind === ObjectKind.Device
      ? `${s.name} is out of the rack. Find it in Floating devices.`
      : `${s.name} is out of the rack.`;
  }
  const spot =
    to.face === RackFace.Side || to.uPosition === null
      ? 'side strip'
      : `${rangeLabel(to.uPosition, s.h)}${to.face === RackFace.Rear ? ' rear' : ''}`;
  return `${s.name} moved to ${to.rackName} ${spot}.`;
}

export const placeFailedTitle = (s: Pick<PlaceSubject, 'name'>, to: PlaceTarget | null): string =>
  to ? `Couldn't move ${s.name}` : `Couldn't take ${s.name} out of the rack`;

/**
 * After a 409 (the item's spot changed under us): what is true now, from the fresh item.
 * `s.from` is the spot the user acted on, `now` is what the API has after the refresh.
 */
export function conflictMessage(s: Pick<PlaceSubject, 'name' | 'from'>, now: ItemDetailDto): string {
  const before = s.from;
  const after = now.placement.elevation;
  const sameSpot =
    !!before &&
    !!after &&
    before.rackId === after.rackId &&
    before.uPosition === after.uPosition &&
    before.face === after.face;
  const what = !after
    ? `${s.name} isn't in a rack now.`
    : sameSpot
      ? `${s.name} is still at ${now.placement.where}, but it was changed.`
      : `${s.name} is now at ${now.placement.where}.`;
  return `Someone changed this a moment ago. ${what} Nothing was moved; the view is up to date.`;
}

import { ObjectKind, RackFace, rangeLabel } from '@simbox/contracts';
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

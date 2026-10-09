import { RackFace } from '@simbox/contracts';
import { Errors } from '../common/errors';
import { type PlacementSpot } from './placement-context';

/** Side mounts have no U; every other face needs one. */
export function spotOf(rackId: string, uPosition: number | null | undefined, face: RackFace): PlacementSpot {
  if (face === RackFace.Side) return { rackId, uPosition: null, face };
  if (uPosition === null || uPosition === undefined) throw Errors.invalid('uPosition', 'Pick a U.');
  return { rackId, uPosition, face };
}

/** 0U items go on the side strip, and only they do. */
export function assertFaceFits(spot: PlacementSpot | null, height: number): void {
  if (!spot) return;
  if (height === 0 && spot.face !== RackFace.Side) throw Errors.invalid('face', 'A 0U item mounts on the side strip.');
  if (height > 0 && spot.face === RackFace.Side) throw Errors.invalid('face', 'Only 0U items mount on the side strip.');
}

import { facesClash, overlaps, RackFace, RuleMessages } from '@simbox/contracts';
import { type PlacementRule } from './placement-rule';

/** No two items on the same U, unless both are half depth on opposite faces. */
export const slotFreeRule: PlacementRule = {
  id: 'slot-free',
  check: ({ to, item, height, isFullDepth, occupants }) => {
    if (!to || to.face === RackFace.Side || to.uPosition === null) return null;
    const low = to.uPosition;
    const hit = occupants.find(
      (o) =>
        o.objectId !== item.data.id &&
        o.face !== RackFace.Side &&
        o.uPosition !== null &&
        overlaps(o.uPosition, o.uHeight, low, height) &&
        facesClash(o, { face: to.face, isFullDepth }),
    );
    return hit ? RuleMessages.taken(Math.max(hit.uPosition!, low), hit.name) : null;
  },
};

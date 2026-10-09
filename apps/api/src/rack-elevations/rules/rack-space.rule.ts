import { RackFace } from '@simbox/contracts';
import { rangeSpaceProblem } from '../../access/rack-space.policy';
import { type PlacementRule } from './placement-rule';

/** You may only leave and enter U you may use: your project's space, or unowned U when that's allowed. */
export const rackSpaceRule: PlacementRule = {
  id: 'rack-space',
  check: ({ user, from, to, height, spaces }) => {
    if (from && from.face !== RackFace.Side && from.uPosition !== null) {
      const leaving = rangeSpaceProblem(user, spaces, from.rackId, from.uPosition, from.uHeight, true);
      if (leaving) return leaving;
    }
    if (!to || to.face === RackFace.Side || to.uPosition === null) return null;
    return rangeSpaceProblem(user, spaces, to.rackId, to.uPosition, height, false);
  },
};

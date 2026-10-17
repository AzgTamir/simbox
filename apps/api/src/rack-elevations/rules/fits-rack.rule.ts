import { fitsRack, RackFace, RuleMessages } from '@simbox/contracts';
import { type PlacementRule } from './placement-rule';

/** 0U side mounts have no U range, so they always fit. */
export const fitsRackRule: PlacementRule = {
  id: 'fits-rack',
  check: ({ to, toRack, height }) => {
    if (!to || !toRack || to.face === RackFace.Side) return null;
    // A missing U never fits (same answer as the old `?? 0`, which failed `lowU >= 1`).
    return to.uPosition !== null && fitsRack(to.uPosition, height, toRack.uHeight)
      ? null
      : RuleMessages.doesntFit(height, toRack.name, toRack.uHeight);
  },
};

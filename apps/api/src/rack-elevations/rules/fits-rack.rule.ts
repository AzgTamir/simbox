import { fitsRack, RackFace, RuleMessages } from '@simbox/contracts';
import { type PlacementRule } from './placement-rule';

/** 0U side mounts have no U range, so they always fit. */
export const fitsRackRule: PlacementRule = {
  id: 'fits-rack',
  check: ({ to, toRack, height }) => {
    if (!to || !toRack || to.face === RackFace.Side) return null;
    return fitsRack(to.uPosition ?? 0, height, toRack.uHeight)
      ? null
      : RuleMessages.doesntFit(height, toRack.name, toRack.uHeight);
  },
};

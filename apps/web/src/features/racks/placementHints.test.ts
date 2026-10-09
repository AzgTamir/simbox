import { ObjectKind, RackFace, RuleMessages } from '@simbox/contracts';
import { R01, R02 } from '../../test/fixtures';
import { placementHint } from './placementHints';
import { type PlaceSubject } from './subject';

const atlas03: PlaceSubject = {
  kind: ObjectKind.Device,
  id: 'd3',
  name: 'sim-atlas-03',
  h: 2,
  isFullDepth: true,
  connectionCount: 0,
  hardwareModelId: 'm1',
  from: R01.items[0].elevation,
};
const atlas01: PlaceSubject = {
  ...atlas03,
  id: 'd1',
  name: 'sim-atlas-01',
  h: 1,
  isFullDepth: false,
  connectionCount: 2,
  from: R01.items[1].elevation,
};
const floating: PlaceSubject = { ...atlas03, id: 'd5', name: 'sim-atlas-05', from: null };
const front = (rack = R01, lowU = 32) => ({ rack, lowU, face: RackFace.Front });

describe('placementHint', () => {
  it('says when the item is already there', () => {
    expect(placementHint(atlas03, front(R01, 33), R01)).toMatchObject({ ok: false, same: true });
  });

  it('allows a move inside your project space', () => {
    expect(placementHint(atlas03, front(R01, 31), R01)).toEqual({ ok: true });
  });

  it('keeps connected items in their rack', () => {
    expect(placementHint(atlas01, front(R02, 5), R01)).toEqual({ ok: false, reason: RuleMessages.connected(2) });
  });

  it('checks the rack height', () => {
    expect(placementHint(floating, front(R02, 42), null)).toEqual({
      ok: false,
      reason: RuleMessages.doesntFit(2, 'R02', 42),
    });
  });

  it('names who takes the U, or says it is restricted', () => {
    expect(placementHint(floating, front(R02, 1), null)).toEqual({ ok: true });
    expect(placementHint(atlas01, front(R01, 34), R01)).toEqual({
      ok: false,
      reason: RuleMessages.taken(34, 'sim-atlas-03'),
    });
    expect(placementHint(atlas01, front(R01, 20), R01)).toEqual({ ok: false, reason: RuleMessages.taken(20, null) });
  });

  it('lets half-depth items share a U from opposite faces', () => {
    const halfRack = { ...R01, items: [R01.items[1]] };
    const other: PlaceSubject = { ...floating, id: 'd7', h: 1, isFullDepth: false };
    expect(placementHint(other, { rack: halfRack, lowU: 10, face: RackFace.Rear }, null)).toMatchObject({ ok: false });
    const inSpace = { ...halfRack, canUseUnowned: true };
    expect(placementHint(other, { rack: inSpace, lowU: 10, face: RackFace.Rear }, null)).toEqual({ ok: true });
  });

  it('blocks space that is not yours', () => {
    expect(placementHint(atlas03, front(R01, 24), R01)).toEqual({ ok: false, reason: RuleMessages.spaceNotAssigned });
    const reserved = { ...R02, space: [{ id: 'x', startU: 1, height: 4, mine: false, canUse: false }] };
    expect(placementHint(floating, front(reserved, 2), null)).toEqual({
      ok: false,
      reason: RuleMessages.spaceOtherProject,
    });
  });

  it('blocks leaving space you may not touch', () => {
    const locked = { ...R01, space: [{ id: 'sp1', startU: 30, height: 8, mine: false, canUse: false }] };
    expect(placementHint(atlas03, front(R02, 5), locked)).toEqual({
      ok: false,
      reason: RuleMessages.leavingOtherProject,
    });
  });
});

import { RackFace, RuleMessages } from '@simbox/contracts';
import { placement } from '../../testing/fixtures';
import { fitsRackRule } from './fits-rack.rule';

const at = (uPosition: number) => ({ rackId: 'k1', uPosition, face: RackFace.Front });

describe('fits-rack rule', () => {
  it('fits inside U1–U42', () => {
    expect(fitsRackRule.check(placement({ to: at(41), height: 2 }))).toBeNull();
  });

  it('refuses the top going past the rack', () => {
    expect(fitsRackRule.check(placement({ to: at(42), height: 2 }))).toBe(RuleMessages.doesntFit(2, 'R01', 42));
  });

  it('refuses a missing U on a front or rear face', () => {
    const ctx = placement({ to: { rackId: 'k1', uPosition: null, face: RackFace.Front }, height: 1 });
    expect(fitsRackRule.check(ctx)).toBe(RuleMessages.doesntFit(1, 'R01', 42));
  });

  it('refuses U0', () => {
    expect(fitsRackRule.check(placement({ to: at(0), height: 1 }))).toBe(RuleMessages.doesntFit(1, 'R01', 42));
  });

  it('ignores side mounts', () => {
    const ctx = placement({ to: { rackId: 'k1', uPosition: null, face: RackFace.Side }, height: 0 });
    expect(fitsRackRule.check(ctx)).toBeNull();
  });

  it('has nothing to say when the item is taken out', () => {
    expect(fitsRackRule.check(placement({ to: null, toRack: null }))).toBeNull();
  });
});

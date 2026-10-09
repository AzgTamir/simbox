import { RackFace, RuleMessages } from '@simbox/contracts';
import { type Occupant } from '../placement-context';
import { placement } from '../../testing/fixtures';
import { slotFreeRule } from './slot-free.rule';

const occupant = (over: Partial<Occupant>): Occupant => ({
  objectId: 'other',
  uPosition: 10,
  uHeight: 2,
  face: RackFace.Front,
  isFullDepth: true,
  name: 'sim-atlas-02',
  ...over,
});

describe('slot-free rule', () => {
  it('lets free U through', () => {
    expect(slotFreeRule.check(placement({ occupants: [occupant({ uPosition: 20 })] }))).toBeNull();
  });

  it('names what takes the U', () => {
    const ctx = placement({ to: { rackId: 'k1', uPosition: 11, face: RackFace.Front }, occupants: [occupant({})] });
    expect(slotFreeRule.check(ctx)).toBe(RuleMessages.taken(11, 'sim-atlas-02'));
  });

  it('does not name hidden items', () => {
    const ctx = placement({ occupants: [occupant({ name: null })] });
    expect(slotFreeRule.check(ctx)).toBe(RuleMessages.taken(10, null));
  });

  it('lets half-depth items share a U on opposite faces', () => {
    const ctx = placement({
      isFullDepth: false,
      to: { rackId: 'k1', uPosition: 10, face: RackFace.Rear },
      occupants: [occupant({ isFullDepth: false })],
    });
    expect(slotFreeRule.check(ctx)).toBeNull();
  });

  it('ignores the item itself and side mounts', () => {
    const ctx = placement({
      occupants: [occupant({ objectId: 'd1' }), occupant({ objectId: 'pdu', face: RackFace.Side, uPosition: null })],
    });
    expect(slotFreeRule.check(ctx)).toBeNull();
  });
});

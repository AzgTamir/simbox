import { RackFace, RuleMessages } from '@simbox/contracts';
import { placement } from '../../testing/fixtures';
import { connectedStaysRule } from './connected-stays.rule';

const inR01 = { rackId: 'k1', uPosition: 20, face: RackFace.Front, uHeight: 1 };

describe('connected-stays rule', () => {
  it('lets unconnected items go anywhere', () => {
    expect(connectedStaysRule.check(placement({ from: inR01, to: { ...inR01, rackId: 'k2' } }))).toBeNull();
  });

  it('lets connected items move within their rack', () => {
    const ctx = placement({
      connectionCount: 4,
      from: inR01,
      to: { rackId: 'k1', uPosition: 30, face: RackFace.Front },
    });
    expect(connectedStaysRule.check(ctx)).toBeNull();
  });

  it('keeps connected items in their rack', () => {
    const ctx = placement({
      connectionCount: 4,
      from: inR01,
      to: { rackId: 'k2', uPosition: 30, face: RackFace.Front },
    });
    expect(connectedStaysRule.check(ctx)).toBe(RuleMessages.connected(4));
  });

  it('does not take connected items out', () => {
    expect(connectedStaysRule.check(placement({ connectionCount: 1, from: inR01, to: null }))).toBe(
      RuleMessages.connected(1),
    );
  });

  it('does not rack items that are already cabled', () => {
    expect(connectedStaysRule.check(placement({ connectionCount: 2, from: null }))).toBe(RuleMessages.connected(2));
  });
});

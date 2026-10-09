import { ObjectKind, RuleMessages } from '@simbox/contracts';
import { placement } from '../../testing/fixtures';
import { itemVisibleRule } from './item-visible.rule';

describe('item-visible rule', () => {
  it('lets visible items through', () => {
    expect(itemVisibleRule.check(placement())).toBeNull();
  });

  it('refuses items hidden from you', () => {
    const item = {
      access: 'restricted' as const,
      data: { id: 'd9', kind: ObjectKind.Device, owner: null, centers: [], tags: [] },
    };
    expect(itemVisibleRule.check(placement({ item }))).toBe(RuleMessages.notVisible);
  });
});

import { RuleMessages } from '@simbox/contracts';
import { pdu, placement } from '../../testing/fixtures';
import { editRightsRule } from './edit-rights.rule';

describe('edit-rights rule', () => {
  it('lets you move what you can change', () => {
    expect(editRightsRule.check(placement({ canEdit: true }))).toBeNull();
  });

  it('says a device is view only', () => {
    expect(editRightsRule.check(placement({ canEdit: false }))).toBe(RuleMessages.cantChangeDevice);
  });

  it('says other items can not be moved', () => {
    const ctx = placement({ canEdit: false, item: { access: 'full', data: pdu() } });
    expect(editRightsRule.check(ctx)).toBe(RuleMessages.cantMoveItem);
  });
});

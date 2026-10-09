import { RuleMessages } from '@simbox/contracts';
import { placement } from '../../testing/fixtures';
import { firstFailure, PLACEMENT_RULES } from './index';

describe('placement rules', () => {
  it('run in the documented order', () => {
    expect(PLACEMENT_RULES.map((r) => r.id)).toEqual([
      'item-visible',
      'edit-rights',
      'connected-stays',
      'fits-rack',
      'slot-free',
      'rack-space',
    ]);
  });

  it('report the first refusal only', () => {
    const failure = firstFailure(placement({ canEdit: false, connectionCount: 3 }));
    expect(failure).toEqual({ ruleId: 'edit-rights', message: RuleMessages.cantChangeDevice });
  });
});

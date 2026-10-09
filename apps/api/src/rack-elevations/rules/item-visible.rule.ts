import { RuleMessages } from '@simbox/contracts';
import { type PlacementRule } from './placement-rule';

export const itemVisibleRule: PlacementRule = {
  id: 'item-visible',
  check: (ctx) => (ctx.item.access === 'full' ? null : RuleMessages.notVisible),
};

import { type PlacementContext } from '../placement-context';
import { connectedStaysRule } from './connected-stays.rule';
import { editRightsRule } from './edit-rights.rule';
import { fitsRackRule } from './fits-rack.rule';
import { itemVisibleRule } from './item-visible.rule';
import { type PlacementRule } from './placement-rule';
import { rackSpaceRule } from './rack-space.rule';
import { slotFreeRule } from './slot-free.rule';

export type { PlacementRule } from './placement-rule';

/** Checked in this order; the first one that refuses wins. Add a rule: one file, one line here. */
export const PLACEMENT_RULES: readonly PlacementRule[] = [
  itemVisibleRule,
  editRightsRule,
  connectedStaysRule,
  fitsRackRule,
  slotFreeRule,
  rackSpaceRule,
];

export interface RuleFailure {
  ruleId: string;
  message: string;
}

export function firstFailure(
  ctx: PlacementContext,
  rules: readonly PlacementRule[] = PLACEMENT_RULES,
): RuleFailure | null {
  for (const rule of rules) {
    const message = rule.check(ctx);
    if (message) return { ruleId: rule.id, message };
  }
  return null;
}

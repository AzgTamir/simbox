import { ObjectKind, RuleMessages } from '@simbox/contracts';
import { type PlacementRule } from './placement-rule';

export const editRightsRule: PlacementRule = {
  id: 'edit-rights',
  check: (ctx) => {
    if (ctx.canEdit) return null;
    return ctx.item.data.kind === ObjectKind.Device ? RuleMessages.cantChangeDevice : RuleMessages.cantMoveItem;
  },
};

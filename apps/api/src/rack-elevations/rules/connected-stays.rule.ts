import { RuleMessages } from '@simbox/contracts';
import { type PlacementRule } from './placement-rule';

/** Cabled items may move within their rack, but not into, out of or between racks. */
export const connectedStaysRule: PlacementRule = {
  id: 'connected-stays',
  check: ({ connectionCount, from, to }) => {
    const leaving = !from || !to || from.rackId !== to.rackId;
    return connectionCount > 0 && leaving ? RuleMessages.connected(connectionCount) : null;
  },
};

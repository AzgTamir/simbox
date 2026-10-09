import { type PlacementContext } from '../placement-context';

/** One reason a placement can be refused. Returns the message users read, or null to let it pass. */
export interface PlacementRule {
  readonly id: string;
  check(ctx: PlacementContext): string | null;
}

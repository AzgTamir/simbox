import { Role, RuleMessages, type SimsUser } from '@simbox/contracts';
import { creationRules } from '../config/creation-rules.config';
import { highestRole, isMember, roleOn } from './role.util';

/** Rack space as the rules need it. Matches RackSlotOwnership and RackSpaceDto. */
export interface SpaceRange {
  id: string;
  rackId: string;
  startU: number;
  height: number;
  projectId: string;
}

/** You may place items in a project's space with at least this role on that project. */
export const SPACE_USE_MIN_ROLE = Role.Developer;

export const spaceAt = <T extends SpaceRange>(spaces: T[], rackId: string, u: number): T | null =>
  spaces.find((s) => s.rackId === rackId && u >= s.startU && u < s.startU + s.height) ?? null;

export const canUseSpace = (user: SimsUser, space: SpaceRange): boolean =>
  roleOn(user, space.projectId) >= SPACE_USE_MIN_ROLE;

export const isMySpace = (user: SimsUser, space: SpaceRange): boolean => isMember(user, space.projectId);

export const canUseUnowned = (user: SimsUser): boolean => highestRole(user) >= creationRules.unownedRackSpace.minRole;

/**
 * Why this U range can't be used (or left, when `leaving`), or null when it can.
 * Every U must be either space you may use, or unowned space when you may use unowned U.
 */
export function rangeSpaceProblem(
  user: SimsUser,
  spaces: SpaceRange[],
  rackId: string,
  lowU: number,
  height: number,
  leaving: boolean,
): string | null {
  for (let u = lowU; u < lowU + height; u++) {
    const space = spaceAt(spaces, rackId, u);
    if (space && !canUseSpace(user, space)) {
      return leaving ? RuleMessages.leavingOtherProject : RuleMessages.spaceOtherProject;
    }
    if (!space && !canUseUnowned(user)) {
      return leaving ? RuleMessages.leavingNotAssigned : RuleMessages.spaceNotAssigned;
    }
  }
  return null;
}

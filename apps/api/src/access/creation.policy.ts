import { Injectable } from '@nestjs/common';
import { RoomType, SimBoxMessages, type SimsUser } from '@simbox/contracts';
import { Errors } from '../common/errors';
import { type CreationRule, creationRules, type SimpleRuleKey } from '../config/creation-rules.config';
import { highestRole, roleOn } from './role.util';

/**
 * Answers "may this user create / change this?" from creation-rules.config.ts and the roles in SIMS `me`.
 * SimBox checks only what lives in its own tables; SIMS checks its items again.
 */
@Injectable()
export class CreationPolicy {
  /** For per-project rules a project id makes your role on that project count; without one, your highest role. */
  can(user: SimsUser, key: SimpleRuleKey, projectId?: string | null): boolean {
    const rule: CreationRule = creationRules[key];
    const role = rule.perProject && projectId ? roleOn(user, projectId) : highestRole(user);
    return role >= rule.minRole;
  }

  canRoom(user: SimsUser, roomType: RoomType): boolean {
    return highestRole(user) >= creationRules.room[roomType].minRole;
  }

  roomTypesFor(user: SimsUser): RoomType[] {
    return Object.values(RoomType).filter((type) => this.canRoom(user, type));
  }

  /** Which of these projects the rule allows (e.g. where you may create devices). */
  projectsWith(user: SimsUser, key: SimpleRuleKey, projectIds: string[]): string[] {
    const { minRole } = creationRules[key];
    return projectIds.filter((id) => roleOn(user, id) >= minRole);
  }

  /** Whether a room of this type may hold it (racks: DC / storage; office switches: office / storage). */
  holds(key: 'rack' | 'officeSwitch', roomType: RoomType): boolean {
    const allowed: readonly RoomType[] = creationRules[key].roomTypes;
    return allowed.includes(roomType);
  }

  assert(user: SimsUser, key: SimpleRuleKey, projectId?: string | null): void {
    if (!this.can(user, key, projectId)) throw Errors.forbidden();
  }

  assertRoom(user: SimsUser, roomType: RoomType): void {
    if (!this.canRoom(user, roomType)) throw Errors.forbidden();
  }

  assertHolds(key: 'rack' | 'officeSwitch', roomType: RoomType): void {
    if (!this.holds(key, roomType)) throw Errors.ruleBlocked(SimBoxMessages.wrongRoomType);
  }
}

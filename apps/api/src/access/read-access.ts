import { Role, type SimsUser } from '@simbox/contracts';
import { Errors } from '../common/errors';
import { roleOn } from './role.util';

/**
 * SimBox only reads, so the only access rules left are about what you may read beyond the public views:
 *  - the Admin page (which project owns rack space): SysAdmin only;
 *  - a project's permission list: Admin (or higher) on that project.
 * Everything else is what SIMS returns for the caller.
 */
export const PROJECT_ACCESS_MIN_ROLE = Role.Admin;

export const canReadLabSetup = (user: SimsUser): boolean => user.isSysAdmin;

export const canReadProjectAccess = (user: SimsUser, projectId: string): boolean =>
  roleOn(user, projectId) >= PROJECT_ACCESS_MIN_ROLE;

export function assertCanReadLabSetup(user: SimsUser): void {
  if (!canReadLabSetup(user)) throw Errors.forbidden();
}

export function assertCanReadProjectAccess(user: SimsUser, projectId: string): void {
  if (!canReadProjectAccess(user, projectId)) throw Errors.forbidden();
}

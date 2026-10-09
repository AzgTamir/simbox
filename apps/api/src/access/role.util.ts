import { Role, type SimsUser } from '@simbox/contracts';

/** Lower than every role: not in the project. */
export const NO_ROLE = -1;

/** The highest role you have anywhere. SysAdmin counts as SysAdmin everywhere. */
export function highestRole(user: SimsUser): number {
  if (user.isSysAdmin) return Role.SysAdmin;
  return user.projectRoles.reduce((top, r) => Math.max(top, r.role), NO_ROLE);
}

/** Your role on one project (SysAdmin everywhere for a SysAdmin, NO_ROLE when you're not in it). */
export function roleOn(user: SimsUser, projectId: string): number {
  if (user.isSysAdmin) return Role.SysAdmin;
  return user.projectRoles.find((r) => r.projectId === projectId)?.role ?? NO_ROLE;
}

/** Listed in the project's permissions (a SysAdmin isn't a member just by being SysAdmin). */
export const isMember = (user: SimsUser, projectId: string): boolean =>
  user.projectRoles.some((r) => r.projectId === projectId);

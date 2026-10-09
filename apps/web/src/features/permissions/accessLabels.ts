import { AccessObjectType, Role } from '@simbox/contracts';

/** Roles a project's manager can hand out. The only screen that names roles is Permissions. */
export const GRANTABLE_ROLES = [Role.Viewer, Role.Developer, Role.Admin] as const;

const ROLE_LABEL: Partial<Record<Role, string>> = {
  [Role.Viewer]: 'Viewer',
  [Role.Developer]: 'Developer',
  [Role.Admin]: 'Admin',
};

export const roleLabel = (r: Role): string => ROLE_LABEL[r] ?? '—';

export const ACCESS_KIND_LABEL: Record<AccessObjectType, string> = {
  [AccessObjectType.User]: 'User',
  [AccessObjectType.LdapGroup]: 'LDAP group',
};

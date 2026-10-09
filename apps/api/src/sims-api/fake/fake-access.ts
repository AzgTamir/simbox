import { type Item, ObjectKind, Role, type SimsUser } from '@simbox/contracts';
import { projectOf } from './fake-item-fields';

/** Who may see and change what, the way the prototype's rules.js fakes SIMS. -1 = no role at all. */

export const highestRole = (u: SimsUser): number =>
  u.isSysAdmin ? Role.SysAdmin : Math.max(-1, ...u.projectRoles.map((r) => r.role));

export const roleOn = (u: SimsUser, projectId: string | null): number => {
  if (u.isSysAdmin) return Role.SysAdmin;
  return u.projectRoles.find((r) => r.projectId === projectId)?.role ?? -1;
};

/** Only devices that belong to a project can be hidden. */
export const isVisible = (u: SimsUser, item: Item): boolean => {
  const projectId = projectOf(item);
  return !projectId || roleOn(u, projectId) >= Role.Viewer;
};

/** Lowest role that may create or change each kind. */
export const minRoleFor: Record<ObjectKind | 'site', Role> = {
  [ObjectKind.Device]: Role.Developer,
  [ObjectKind.OfficeSwitch]: Role.Developer,
  [ObjectKind.DcSwitch]: Role.SysAdmin,
  [ObjectKind.SerialSwitch]: Role.SysAdmin,
  [ObjectKind.Pdu]: Role.SysAdmin,
  site: Role.SysAdmin,
};

/** A device in a project: your role on that project. Anything else: your highest role. */
export const canEdit = (u: SimsUser, item: Item): boolean => {
  const projectId = projectOf(item);
  if (projectId) return roleOn(u, projectId) >= minRoleFor[item.kind];
  return highestRole(u) >= minRoleFor[item.kind];
};

/** Devices check the project they go into; the rest check your highest role. */
export const canCreate = (u: SimsUser, what: ObjectKind | 'site', projectId: string | null = null): boolean =>
  projectId ? roleOn(u, projectId) >= minRoleFor[what] : highestRole(u) >= minRoleFor[what];

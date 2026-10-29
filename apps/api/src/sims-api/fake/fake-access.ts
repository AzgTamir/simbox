import { isPublicKind, type Item, Role, type SimsUser } from '@simbox/contracts';
import { projectOf } from './fake-item-fields';

/** Who may see what, the way the prototype's rules.js fakes SIMS. -1 = no role at all. */

export const roleOn = (u: SimsUser, projectId: string | null): number => {
  if (u.isSysAdmin) return Role.SysAdmin;
  return u.projectRoles.find((r) => r.projectId === projectId)?.role ?? -1;
};

/** DC switches, serial switches and PDUs are public. Only devices that belong to a project can be hidden. */
export const isVisible = (u: SimsUser, item: Item): boolean => {
  if (isPublicKind(item.kind)) return true;
  const projectId = projectOf(item);
  return !projectId || roleOn(u, projectId) >= Role.Viewer;
};

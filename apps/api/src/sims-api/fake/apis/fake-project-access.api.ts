import { Injectable } from '@nestjs/common';
import {
  AccessObjectType,
  type NewProjectAccessEntry,
  type ProjectAccessApi,
  type ProjectAccessEntry,
  Role,
  type SimsUser,
} from '@simbox/contracts';
import { roleOn } from '../fake-access';
import { FakeErrors } from '../fake-errors';
import { requireName } from '../fake-guards';
import { FakeSimsStore } from '../fake-sims-store';
import { copy, newId, sameName } from '../fake-util';

const GRANTABLE = [Role.Viewer, Role.Developer, Role.Admin];

/** Permission rows. Only Admins of that project manage them; nobody removes their own row. */
@Injectable()
export class FakeProjectAccessApi implements ProjectAccessApi {
  constructor(private readonly store: FakeSimsStore) {}

  async list(projectId: string): Promise<ProjectAccessEntry[]> {
    return copy(this.rowsFor(projectId).rows);
  }

  async add(projectId: string, entry: NewProjectAccessEntry): Promise<ProjectAccessEntry> {
    const { rows } = this.rowsFor(projectId);
    const objectName = requireName(entry.objectName, 'objectName');
    if (!GRANTABLE.includes(entry.role)) throw FakeErrors.invalid('role', 'Pick one of the roles in the list.');
    if (!Object.values(AccessObjectType).includes(entry.objectType))
      throw FakeErrors.invalid('objectType', 'Pick a user or a group.');
    if (rows.some((r) => r.objectType === entry.objectType && sameName(r.objectName, objectName)))
      throw FakeErrors.conflict('ALREADY_LISTED', 'That name already has access to this project.');
    const row: ProjectAccessEntry = { id: newId(), objectName, objectType: entry.objectType, role: entry.role };
    rows.push(row);
    return copy(row);
  }

  async remove(projectId: string, entryId: string): Promise<void> {
    const { rows, user } = this.rowsFor(projectId);
    const i = rows.findIndex((r) => r.id === entryId);
    if (i < 0) throw FakeErrors.notFound();
    if (rows[i].objectType === AccessObjectType.User && rows[i].objectName === user.userName)
      throw FakeErrors.forbidden("You can't remove your own access.");
    rows.splice(i, 1);
  }

  private rowsFor(projectId: string): { rows: ProjectAccessEntry[]; user: SimsUser } {
    const user = this.store.currentUser();
    const { data } = this.store;
    if (!data.projects.some((p) => p.id === projectId)) throw FakeErrors.notFound();
    if (roleOn(user, projectId) < Role.Admin) throw FakeErrors.forbidden("You can't manage access to this project.");
    return { rows: (data.access[projectId] ??= []), user };
  }
}

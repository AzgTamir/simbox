import { Injectable } from '@nestjs/common';
import { type ProjectAccessApi, type ProjectAccessEntry, Role } from '@simbox/contracts';
import { roleOn } from '../fake-access';
import { FakeErrors } from '../fake-errors';
import { FakeSimsStore } from '../fake-sims-store';
import { copy } from '../fake-util';

/** Permission rows, read-only. Only Admins of that project may read them. */
@Injectable()
export class FakeProjectAccessApi implements ProjectAccessApi {
  constructor(private readonly store: FakeSimsStore) {}

  async list(projectId: string): Promise<ProjectAccessEntry[]> {
    return copy(this.rowsFor(projectId).rows);
  }

  private rowsFor(projectId: string): { rows: ProjectAccessEntry[] } {
    const user = this.store.currentUser();
    const { data } = this.store;
    if (!data.projects.some((p) => p.id === projectId)) throw FakeErrors.notFound();
    if (roleOn(user, projectId) < Role.Admin)
      throw FakeErrors.forbidden("You can't see who has access to this project.");
    return { rows: data.access[projectId] ?? [] };
  }
}

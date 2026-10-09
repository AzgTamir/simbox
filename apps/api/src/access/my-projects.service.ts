import { Inject, Injectable } from '@nestjs/common';
import { type Project, type ReferenceApi, type SimsUser } from '@simbox/contracts';
import { SIMS } from '../sims-api/sims-api.tokens';

/** The projects that count as "yours": every project for a SysAdmin, else the ones you have a role on. */
@Injectable()
export class MyProjects {
  constructor(@Inject(SIMS.Reference) private readonly reference: ReferenceApi) {}

  async list(user: SimsUser): Promise<Project[]> {
    const all = await this.reference.projects();
    if (user.isSysAdmin) return all;
    const mine = new Set(user.projectRoles.map((r) => r.projectId));
    return all.filter((p) => mine.has(p.id));
  }

  async ids(user: SimsUser): Promise<string[]> {
    return (await this.list(user)).map((p) => p.id);
  }
}

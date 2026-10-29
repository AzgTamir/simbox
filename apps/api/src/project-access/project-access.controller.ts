import { Controller, Get, Inject, Param } from '@nestjs/common';
import { type ProjectAccessApi, type ProjectAccessEntry } from '@simbox/contracts';
import { assertCanReadProjectAccess } from '../access/read-access';
import { CurrentUser } from '../auth/current-user.service';
import { SIMS } from '../sims-api/sims-api.tokens';

/** The Permissions page, read-only. Permissions are managed in SIMS; SimBox stores nothing. */
@Controller('projects/:projectId/permissions')
export class ProjectAccessController {
  constructor(
    @Inject(SIMS.ProjectAccess) private readonly access: ProjectAccessApi,
    private readonly currentUser: CurrentUser,
  ) {}

  @Get()
  async list(@Param('projectId') projectId: string): Promise<ProjectAccessEntry[]> {
    assertCanReadProjectAccess(await this.currentUser.get(), projectId);
    return this.access.list(projectId);
  }
}

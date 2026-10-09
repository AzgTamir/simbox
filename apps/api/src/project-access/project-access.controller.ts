import { Body, Controller, Delete, Get, HttpCode, Inject, Param, Post } from '@nestjs/common';
import { type ProjectAccessApi, type ProjectAccessEntry } from '@simbox/contracts';
import { CreationPolicy } from '../access/creation.policy';
import { CurrentUser } from '../auth/current-user.service';
import { SIMS } from '../sims-api/sims-api.tokens';
import { NewAccessEntryBody } from './dto/access-entry.body';

/** The Permissions page. SimBox stores nothing: a pre-check, then SIMS stores and checks every change. */
@Controller('projects/:projectId/permissions')
export class ProjectAccessController {
  constructor(
    @Inject(SIMS.ProjectAccess) private readonly access: ProjectAccessApi,
    private readonly policy: CreationPolicy,
    private readonly currentUser: CurrentUser,
  ) {}

  @Get()
  async list(@Param('projectId') projectId: string): Promise<ProjectAccessEntry[]> {
    await this.assertManages(projectId);
    return this.access.list(projectId);
  }

  @Post()
  async add(@Param('projectId') projectId: string, @Body() body: NewAccessEntryBody): Promise<ProjectAccessEntry> {
    await this.assertManages(projectId);
    return this.access.add(projectId, {
      objectName: body.objectName.trim(),
      objectType: body.objectType,
      role: body.role,
    });
  }

  @Delete(':id')
  @HttpCode(204)
  async remove(@Param('projectId') projectId: string, @Param('id') id: string): Promise<void> {
    await this.assertManages(projectId);
    await this.access.remove(projectId, id);
  }

  private async assertManages(projectId: string): Promise<void> {
    this.policy.assert(await this.currentUser.get(), 'projectAccess', projectId);
  }
}

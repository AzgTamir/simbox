import { Injectable } from '@nestjs/common';
import { type CapabilitiesDto, type SimsUser } from '@simbox/contracts';
import { MyProjects } from './my-projects.service';
import { canReadLabSetup, canReadProjectAccess } from './read-access';

/** Which pages the UI shows this user. Booleans and ids only: no role ever leaves the server. */
@Injectable()
export class CapabilitiesService {
  constructor(private readonly myProjects: MyProjects) {}

  async for(user: SimsUser): Promise<CapabilitiesDto> {
    const projectIds = await this.myProjects.ids(user);
    return {
      accessProjectIds: projectIds.filter((id) => canReadProjectAccess(user, id)),
      labSetup: canReadLabSetup(user),
    };
  }
}

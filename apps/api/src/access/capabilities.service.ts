import { Injectable } from '@nestjs/common';
import { type CapabilitiesDto, type SimsUser } from '@simbox/contracts';
import { CreationPolicy } from './creation.policy';
import { MyProjects } from './my-projects.service';

/** What the UI may render for this user. Booleans and ids only: no role ever leaves the server. */
@Injectable()
export class CapabilitiesService {
  constructor(
    private readonly policy: CreationPolicy,
    private readonly myProjects: MyProjects,
  ) {}

  async for(user: SimsUser): Promise<CapabilitiesDto> {
    const projectIds = await this.myProjects.ids(user);
    const can = (key: Parameters<CreationPolicy['can']>[1]) => this.policy.can(user, key);
    return {
      create: {
        site: can('site'),
        roomTypes: this.policy.roomTypesFor(user),
        rack: can('rack'),
        officeSwitch: can('officeSwitch'),
        dcSwitch: can('dcSwitch'),
        serialSwitch: can('serialSwitch'),
        pdu: can('pdu'),
        device: can('device'),
        hardwareModel: can('hardwareModel'),
        rackSpace: can('rackSpace'),
      },
      deviceProjectIds: this.policy.projectsWith(user, 'device', projectIds),
      accessProjectIds: this.policy.projectsWith(user, 'projectAccess', projectIds),
      labSetup: can('rackSpace'),
    };
  }
}

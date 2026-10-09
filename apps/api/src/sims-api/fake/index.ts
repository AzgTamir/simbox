import { type Provider } from '@nestjs/common';
import { SIMS } from '../sims-api.tokens';
import { FakeAuthApi } from './apis/fake-auth.api';
import { FakeConnectionsApi } from './apis/fake-connections.api';
import { FakeDevicesApi } from './apis/fake-devices.api';
import { FakeHardwareModelUsageApi } from './apis/fake-hardware-model-usage.api';
import { FakeIdentityApi } from './apis/fake-identity.api';
import { FakeInfrastructureApi } from './apis/fake-infrastructure.api';
import { FakeItemsApi } from './apis/fake-items.api';
import { FakeOfficeSwitchesApi } from './apis/fake-office-switches.api';
import { FakeProjectAccessApi } from './apis/fake-project-access.api';
import { FakeReferenceApi } from './apis/fake-reference.api';
import { FakeSearchApi } from './apis/fake-search.api';
import { FakeSitesApi } from './apis/fake-sites.api';
import { FakeTagsApi } from './apis/fake-tags.api';
import { FakeSimsStore } from './fake-sims-store';

/** SIMS_API=fake: one shared in-memory store, and every SIMS token → its fake. */
export const fakeSimsProviders: Provider[] = [
  FakeSimsStore,
  { provide: SIMS.Auth, useClass: FakeAuthApi },
  { provide: SIMS.Identity, useClass: FakeIdentityApi },
  { provide: SIMS.Items, useClass: FakeItemsApi },
  { provide: SIMS.Search, useClass: FakeSearchApi },
  { provide: SIMS.Devices, useClass: FakeDevicesApi },
  { provide: SIMS.Connections, useClass: FakeConnectionsApi },
  { provide: SIMS.OfficeSwitches, useClass: FakeOfficeSwitchesApi },
  { provide: SIMS.Infrastructure, useClass: FakeInfrastructureApi },
  { provide: SIMS.Sites, useClass: FakeSitesApi },
  { provide: SIMS.Reference, useClass: FakeReferenceApi },
  { provide: SIMS.Tags, useClass: FakeTagsApi },
  { provide: SIMS.ProjectAccess, useClass: FakeProjectAccessApi },
  { provide: SIMS.HardwareModelUsage, useClass: FakeHardwareModelUsageApi },
];

export { FakeSimsStore } from './fake-sims-store';
export { createFakeSimsData, type FakeSimsData, type FakeUser } from './fake-sims-data';
export { FAKE_TOKEN_PREFIX, fakeTokenFor, runAs } from './fake-token';

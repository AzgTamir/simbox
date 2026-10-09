import { type Provider } from '@nestjs/common';
import { SIMS } from '../sims-api.tokens';
import { SimsAuthClient } from './auth.client';
import { SimsConnectionsClient } from './connections.client';
import { SimsDevicesClient } from './devices.client';
import { SimsHardwareModelUsageClient } from './hardware-model-usage.client';
import { SimsIdentityClient } from './identity.client';
import { SimsInfrastructureClient } from './infrastructure.client';
import { SimsItemsClient } from './items.client';
import { SimsOfficeSwitchesClient } from './office-switches.client';
import { SimsProjectAccessClient } from './project-access.client';
import { SimsReferenceClient } from './reference.client';
import { SimsSearchClient } from './search.client';
import { SimsSitesClient } from './sites.client';
import { SimsTagsClient } from './tags.client';

/** SIMS_API=real: every SIMS token → its placeholder client. Wire the SIMS_API_CALL()s inside each client. */
export const simsClientProviders: Provider[] = [
  { provide: SIMS.Auth, useClass: SimsAuthClient },
  { provide: SIMS.Identity, useClass: SimsIdentityClient },
  { provide: SIMS.Items, useClass: SimsItemsClient },
  { provide: SIMS.Search, useClass: SimsSearchClient },
  { provide: SIMS.Devices, useClass: SimsDevicesClient },
  { provide: SIMS.Connections, useClass: SimsConnectionsClient },
  { provide: SIMS.OfficeSwitches, useClass: SimsOfficeSwitchesClient },
  { provide: SIMS.Infrastructure, useClass: SimsInfrastructureClient },
  { provide: SIMS.Sites, useClass: SimsSitesClient },
  { provide: SIMS.Reference, useClass: SimsReferenceClient },
  { provide: SIMS.Tags, useClass: SimsTagsClient },
  { provide: SIMS.ProjectAccess, useClass: SimsProjectAccessClient },
  { provide: SIMS.HardwareModelUsage, useClass: SimsHardwareModelUsageClient },
];

export {
  SimsAuthClient,
  SimsConnectionsClient,
  SimsDevicesClient,
  SimsHardwareModelUsageClient,
  SimsIdentityClient,
  SimsInfrastructureClient,
  SimsItemsClient,
  SimsOfficeSwitchesClient,
  SimsProjectAccessClient,
  SimsReferenceClient,
  SimsSearchClient,
  SimsSitesClient,
  SimsTagsClient,
};

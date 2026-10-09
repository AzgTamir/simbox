import { type DeviceItem, ObjectKind, type PduItem, RackFace, Role, type SimsUser } from '@simbox/contracts';
import { type PlacementContext } from '../rack-elevations/placement-context';

/** Small builders for unit tests. Only what a test sets differs from a plain, allowed case. */

export const user = (over: Partial<SimsUser> = {}): SimsUser => ({
  userName: 'tester',
  displayName: 'Tester',
  isSysAdmin: false,
  projectRoles: [],
  ...over,
});

export const withRole = (projectId: string, role: Role, over: Partial<SimsUser> = {}): SimsUser =>
  user({ projectRoles: [{ projectId, role }], ...over });

export const sysAdmin = (): SimsUser => user({ isSysAdmin: true });

export const device = (over: Partial<DeviceItem> = {}): DeviceItem => ({
  kind: ObjectKind.Device,
  id: 'd1',
  name: 'sim-1',
  description: '',
  mandalabId: null,
  projectId: 'p1',
  creator: 'tester',
  claimedTime: null,
  isPrivate: false,
  centerIds: [],
  tagIds: [],
  hardwareModelId: null,
  ports: [],
  outlets: [],
  serial: null,
  ...over,
});

export const pdu = (over: Partial<PduItem> = {}): PduItem => ({
  kind: ObjectKind.Pdu,
  id: 'pdu1',
  name: 'pdu-1',
  description: '',
  mandalabId: null,
  hardwareModelId: null,
  zoneId: null,
  outlets: [],
  ...over,
});

/** A Developer on p1 moving a visible, unconnected 1U device to R01 U10 front, in unowned space they may not use. */
export const placement = (over: Partial<PlacementContext> = {}): PlacementContext => ({
  user: withRole('p1', Role.Developer),
  item: { access: 'full', data: device() },
  canEdit: true,
  connectionCount: 0,
  isFullDepth: true,
  height: 1,
  from: null,
  to: { rackId: 'k1', uPosition: 10, face: RackFace.Front },
  toRack: { id: 'k1', name: 'R01', uHeight: 42 },
  occupants: [],
  spaces: [],
  ...over,
});

export const space = (rackId: string, startU: number, height: number, projectId: string) => ({
  id: `s-${rackId}-${startU}`,
  rackId,
  startU,
  height,
  projectId,
});

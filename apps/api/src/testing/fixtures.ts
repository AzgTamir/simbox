import { type DeviceItem, ObjectKind, type PduItem, type Role, type SimsUser } from '@simbox/contracts';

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
  portLayout: null,
  customFields: [],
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
  customFields: [],
  outlets: [],
  ...over,
});

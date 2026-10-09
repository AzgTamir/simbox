import {
  type CapabilitiesDto,
  type FloatingDeviceDto,
  type ItemDetailDto,
  type MeDto,
  ObjectKind,
  Placement,
  RackFace,
  type RackViewDto,
  type ReferenceDto,
  RoomType,
} from '@simbox/contracts';

export const ME: MeDto = { userName: 'noa.s', displayName: 'Noa Shalev' };

export const CAPS: CapabilitiesDto = {
  create: {
    site: false,
    roomTypes: [],
    rack: false,
    officeSwitch: true,
    dcSwitch: false,
    serialSwitch: false,
    pdu: false,
    device: true,
    hardwareModel: false,
    rackSpace: false,
  },
  deviceProjectIds: ['p1', 'p2'],
  accessProjectIds: [],
  labSetup: false,
};

export const REF: ReferenceDto = {
  sites: [{ id: 's1', name: 'Haifa Lab' }],
  projects: [
    { id: 'p1', name: 'Atlas' },
    { id: 'p2', name: 'Borealis' },
  ],
  centers: [{ id: 'c1', name: 'Haifa' }],
  networks: [{ id: 'n1', name: 'lab-net' }],
  tags: [
    { id: 't1', name: 'gpu' },
    { id: 't2', name: 'loaner' },
  ],
};

export const FLOATING: FloatingDeviceDto[] = [
  {
    id: 'd5',
    name: 'sim-atlas-05',
    description: '',
    projectId: 'p1',
    hardwareModelId: null,
    uHeight: 2,
    claimedTime: null,
    canEdit: true,
  },
];

const elevation = (id: string, objectId: string, uPosition: number, uHeight: number, face = RackFace.Front) => ({
  id,
  rackId: 'k1',
  objectKind: ObjectKind.Device,
  objectId,
  uPosition,
  uHeight,
  face,
  version: 1,
});

const full = (id: string, name: string) => ({
  access: 'full' as const,
  data: { id, kind: ObjectKind.Device, name, hardwareModelId: null },
});

/** R01, 42U: sim-atlas-03 at U33–U34 (cabled once), a restricted item at U20, Atlas owns U30–U37. */
export const R01: RackViewDto = {
  rack: { id: 'k1', name: 'R01', roomId: 'r1', uHeight: 42, description: null, itemCount: 2 },
  items: [
    {
      elevation: elevation('e3', 'd3', 33, 2),
      isFullDepth: true,
      connectionCount: 0,
      canMove: true,
      item: full('d3', 'sim-atlas-03'),
    },
    {
      elevation: elevation('e1', 'd1', 10, 1),
      isFullDepth: false,
      connectionCount: 2,
      canMove: true,
      item: full('d1', 'sim-atlas-01'),
    },
    {
      elevation: elevation('e9', 'd9', 20, 1),
      isFullDepth: true,
      connectionCount: 0,
      canMove: false,
      item: {
        access: 'restricted',
        data: { id: 'd9', kind: ObjectKind.Device, owner: 'eli.k', centers: [], tags: [] },
      },
    },
  ],
  space: [{ id: 'sp1', startU: 30, height: 8, mine: true, canUse: true }],
  canUseUnowned: false,
};

export const R02: RackViewDto = {
  rack: { id: 'k2', name: 'R02', roomId: 'r1', uHeight: 42, description: null, itemCount: 0 },
  items: [],
  space: [],
  canUseUnowned: true,
};

export const DC1 = { id: 'r1', name: 'DC-1', siteId: 's1', roomType: RoomType.Dc, rackCount: 2 };

export const ATLAS01_DETAIL: ItemDetailDto = {
  item: {
    kind: ObjectKind.Device,
    id: 'd1',
    name: 'sim-atlas-01',
    description: 'Atlas test box',
    mandalabId: 4411,
    projectId: 'p1',
    creator: 'noa.s',
    claimedTime: '2026-09-01',
    isPrivate: false,
    centerIds: ['c1'],
    tagIds: ['t1'],
    hardwareModelId: 'm1',
    ports: [
      {
        portNumber: 1,
        name: 'eth0',
        networkId: 'n1',
        macAnnotation: null,
        creator: null,
        connectedTime: null,
        switchPort: { switchKind: ObjectKind.DcSwitch, switchId: 'sw1', portNumber: 7 },
      },
    ],
    outlets: [],
    serial: null,
  },
  placement: {
    placement: Placement.Racked,
    site: { id: 's1', name: 'Haifa Lab' },
    room: { id: 'r1', name: 'DC-1', roomType: RoomType.Dc },
    rack: { id: 'k1', name: 'R01' },
    elevation: R01.items[1].elevation,
    where: 'Haifa Lab · DC-1 · R01 · U10',
  },
  hardwareModel: {
    id: 'm1',
    manufacturer: 'Dell',
    model: 'PowerEdge R650',
    kind: ObjectKind.Device,
    uHeight: 1,
    isFullDepth: false,
    description: null,
    portCount: 1,
    outletCount: null,
    inUse: 3,
  },
  uHeight: 1,
  isFullDepth: false,
  connectionCount: 1,
  canEdit: true,
  related: {
    sw1: { access: 'full', data: { id: 'sw1', kind: ObjectKind.DcSwitch, name: 'dc-sw-r01', hardwareModelId: null } },
  },
};

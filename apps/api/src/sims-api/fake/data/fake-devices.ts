import {
  type DeviceItem,
  type DevicePort,
  ObjectKind,
  type OutletRef,
  PortLayout,
  type SwitchPortRef,
} from '@simbox/contracts';
import { ids } from '../../../demo/demo-ids';
import { SERIAL_SPEED } from './port-builders';

/** The prototype's devices, written from the device side. mirrorLinks() sets the switch ends to match. */

const { device: d, project: p, center: c, tag: g, network: n, model: m, dcSwitch: dc, officeSwitch: of } = ids;

const CABLED_BY = 'itzik.b';
const CABLED_ON = '2026-08-14';

const toDc = (switchId: string, portNumber: number): SwitchPortRef => ({
  switchKind: ObjectKind.DcSwitch,
  switchId,
  portNumber,
});
const toOffice = (switchId: string, portNumber: number): SwitchPortRef => ({
  switchKind: ObjectKind.OfficeSwitch,
  switchId,
  portNumber,
});

interface PortSpec {
  networkId: string | null;
  switchPort?: SwitchPortRef;
  macAnnotation?: string;
}

/** Ports eth0, eth1, … in order. */
const ports = (...specs: PortSpec[]): DevicePort[] =>
  specs.map((s, i) => ({
    portNumber: i + 1,
    name: `eth${i}`,
    networkId: s.networkId,
    macAnnotation: s.macAnnotation ?? null,
    creator: s.switchPort ? CABLED_BY : null,
    connectedTime: s.switchPort ? CABLED_ON : null,
    switchPort: s.switchPort ?? null,
  }));

const outlets = (pduId: string, ...numbers: number[]): OutletRef[] =>
  numbers.map((outletNumber) => ({ pduId, outletNumber }));

type DeviceSpec = Pick<
  DeviceItem,
  'id' | 'name' | 'projectId' | 'creator' | 'centerIds' | 'hardwareModelId' | 'ports'
> &
  Partial<DeviceItem>;

const device = (s: DeviceSpec): DeviceItem => ({
  kind: ObjectKind.Device,
  description: '',
  mandalabId: null,
  claimedTime: null,
  isPrivate: false,
  tagIds: [],
  portLayout: null,
  customFields: [],
  outlets: [],
  serial: null,
  ...s,
});

export const fakeDevices: DeviceItem[] = [
  device({
    id: d.simAtlas01,
    name: 'sim-atlas-01',
    description: 'GPU sim node',
    mandalabId: 9001,
    projectId: p.atlas,
    creator: 'omer.l',
    claimedTime: '2026-09-28',
    isPrivate: true,
    centerIds: [c.simTeam],
    tagIds: [g.gpu],
    customFields: [
      { name: 'Warranty until', value: '2027-03-01' },
      { name: 'Cost center', value: 'CC-4410' },
      { name: 'Backed up', value: true },
      { name: 'GPUs', value: 8 },
      { name: 'Asset note', value: 'Moved from the old lab in September. Keep away from the loud air conditioner.' },
    ],
    hardwareModelId: m.supermicro6029P,
    ports: ports(
      { networkId: n.labMgmt, switchPort: toDc(dc.dcSwR01, 3), macAnnotation: '3C:EC:EF:10:00:01' },
      { networkId: n.simData, switchPort: toDc(dc.dcSwR01, 4), macAnnotation: '3C:EC:EF:10:00:02' },
    ),
    outlets: outlets(ids.pdu.pduR01a, 1, 2),
    serial: { serialSwitchId: ids.serialSwitch.serR01, portNumber: 2, speed: SERIAL_SPEED },
  }),
  device({
    id: d.simAtlas02,
    name: 'sim-atlas-02',
    mandalabId: 9002,
    projectId: p.atlas,
    creator: 'noa.s',
    claimedTime: '2026-09-21',
    centerIds: [c.simTeam],
    hardwareModelId: m.supermicro6029P,
    ports: ports({ networkId: n.labMgmt, switchPort: toDc(dc.dcSwR01, 5) }, { networkId: n.simData }),
    outlets: outlets(ids.pdu.pduR01a, 3),
  }),
  device({
    id: d.simAtlas03,
    name: 'sim-atlas-03',
    description: 'Burn-in, not cabled yet',
    mandalabId: 9005,
    projectId: p.atlas,
    creator: 'omer.l',
    claimedTime: '2026-09-30',
    centerIds: [c.simTeam],
    tagIds: [g.burnIn],
    portLayout: PortLayout.Column,
    hardwareModelId: m.dellR650,
    ports: ports({ networkId: n.simData }, { networkId: null }),
  }),
  device({
    id: d.srvCobalt01,
    name: 'srv-cobalt-01',
    description: 'QA regression server',
    mandalabId: 9003,
    projectId: p.cobalt,
    creator: 'yael.m',
    claimedTime: '2026-07-02',
    isPrivate: true,
    centerIds: [c.qaCenter],
    tagIds: [g.critical],
    hardwareModelId: m.dellR750,
    ports: ports(
      { networkId: n.qaIsolated, switchPort: toDc(dc.dcSwR01, 7) },
      { networkId: n.qaIsolated, switchPort: toDc(dc.dcSwR01, 8) },
    ),
    outlets: outlets(ids.pdu.pduR01a, 5, 6),
  }),
  device({
    id: d.storage01,
    name: 'storage-01',
    description: 'Shared NAS, not cabled',
    mandalabId: 9004,
    projectId: null,
    creator: 'itzik.b',
    centerIds: [c.rdInfra],
    hardwareModelId: m.supermicro6049P,
    ports: ports({ networkId: n.labMgmt }, { networkId: n.labMgmt }),
  }),
  device({
    id: d.srvBor01,
    name: 'srv-bor-01',
    mandalabId: 9006,
    projectId: p.borealis,
    creator: 'noa.s',
    claimedTime: '2026-09-12',
    centerIds: [c.rdInfra],
    hardwareModelId: m.dellR650,
    ports: ports({ networkId: n.labMgmt, switchPort: toDc(dc.dcSwR02, 2) }),
    outlets: outlets(ids.pdu.pduR02a, 1),
  }),
  device({
    id: d.srvBor02,
    name: 'srv-bor-02',
    description: 'Build server',
    mandalabId: 9007,
    projectId: p.borealis,
    creator: 'ron.a',
    claimedTime: '2026-08-30',
    centerIds: [c.rdInfra],
    tagIds: [g.critical],
    hardwareModelId: m.dellR750,
    ports: ports(
      { networkId: n.labMgmt, switchPort: toDc(dc.dcSwR02, 3) },
      { networkId: n.simData, switchPort: toDc(dc.dcSwR02, 4) },
    ),
    outlets: outlets(ids.pdu.pduR02a, 2, 3),
  }),
  device({
    id: d.simCobalt02,
    name: 'sim-cobalt-02',
    mandalabId: 9008,
    projectId: p.cobalt,
    creator: 'yael.m',
    claimedTime: '2026-09-25',
    centerIds: [c.qaCenter],
    hardwareModelId: m.supermicro6029P,
    ports: ports({ networkId: n.qaIsolated, switchPort: toDc(dc.dcSwR02, 9) }),
  }),
  device({
    id: d.simSpare07,
    name: 'sim-spare-07',
    description: 'Spare, ready to lend',
    mandalabId: 9009,
    projectId: null,
    creator: 'itzik.b',
    centerIds: [c.rdInfra],
    tagIds: [g.loaner],
    hardwareModelId: m.supermicro6029P,
    ports: ports({ networkId: null }, { networkId: null }),
  }),
  device({
    id: d.simAtlas09,
    name: 'sim-atlas-09',
    mandalabId: 9010,
    projectId: p.atlas,
    creator: 'omer.l',
    claimedTime: '2026-09-18',
    centerIds: [c.simTeam],
    hardwareModelId: m.supermicro6029P,
    ports: ports({ networkId: n.labMgmt, switchPort: toDc(dc.dcSwN01, 1) }, { networkId: null }),
  }),
  device({
    id: d.simAtlas05,
    name: 'sim-atlas-05',
    description: 'Waiting for a rack slot',
    mandalabId: 9011,
    projectId: p.atlas,
    creator: 'omer.l',
    claimedTime: '2026-09-29',
    centerIds: [c.simTeam],
    tagIds: [g.loaner],
    hardwareModelId: m.supermicro6029P,
    ports: ports({ networkId: null }, { networkId: null }),
  }),
  device({
    id: d.labPc11,
    name: 'lab-pc-11',
    description: 'Created from scratch',
    projectId: null,
    creator: 'dana.r',
    centerIds: [c.qaCenter],
    hardwareModelId: null,
    ports: ports({ networkId: null }),
  }),
  device({
    id: d.simBor07,
    name: 'sim-bor-07',
    mandalabId: 9013,
    projectId: p.borealis,
    creator: 'noa.s',
    claimedTime: '2026-09-27',
    centerIds: [c.rdInfra],
    hardwareModelId: m.supermicro6029P,
    ports: ports({ networkId: null }, { networkId: null }),
  }),
  device({
    id: d.laptopSim01,
    name: 'laptop-sim-01',
    description: 'Desk rig',
    projectId: p.atlas,
    creator: 'dana.r',
    claimedTime: '2026-09-15',
    centerIds: [c.simTeam],
    hardwareModelId: null,
    ports: ports({ networkId: n.officeLan, switchPort: toOffice(of.mk3f01, 5), macAnnotation: 'F8:4D:89:22:01:AA' }),
  }),
  device({
    id: d.devBox22,
    name: 'dev-box-22',
    projectId: p.cobalt,
    creator: 'yael.m',
    claimedTime: '2026-09-02',
    centerIds: [c.qaCenter],
    hardwareModelId: null,
    ports: ports({ networkId: n.officeLan, switchPort: toOffice(of.mk3f01, 6) }),
  }),
  device({
    id: d.ws14,
    name: 'ws-14',
    description: 'Shared workstation',
    projectId: null,
    creator: 'itzik.b',
    centerIds: [c.networks],
    hardwareModelId: null,
    ports: ports({ networkId: n.officeLan, switchPort: toOffice(of.mk3f01, 12) }),
  }),
  device({
    id: d.simAtlas11,
    name: 'sim-atlas-11',
    mandalabId: 9017,
    projectId: p.atlas,
    creator: 'omer.l',
    claimedTime: '2026-09-26',
    centerIds: [c.simTeam],
    hardwareModelId: m.supermicro6029P,
    ports: ports({ networkId: n.officeLan, switchPort: toOffice(of.mk7f01, 2) }, { networkId: null }),
  }),
  device({
    id: d.qaRig03,
    name: 'qa-rig-03',
    mandalabId: 9018,
    projectId: p.cobalt,
    creator: 'yael.m',
    claimedTime: '2026-09-10',
    centerIds: [c.qaCenter],
    hardwareModelId: m.supermicro6029P,
    ports: ports({ networkId: null }),
  }),
];

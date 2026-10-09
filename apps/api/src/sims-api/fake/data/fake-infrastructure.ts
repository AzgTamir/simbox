import {
  type DcSwitchItem,
  ObjectKind,
  type OfficeSwitchItem,
  type PduItem,
  PortType,
  type SerialSwitchItem,
} from '@simbox/contracts';
import { ids } from '../../../demo/demo-ids';
import { emptyOutlets, officePortType, SERIAL_SPEED, switchPorts } from './port-builders';

/** Switches and PDUs with every port empty. mirrorLinks() fills in what the devices are plugged into. */

const { model: m, room: r, center: c, tag: g } = ids;

const dcSwitch = (id: string, name: string, ip: string, mandalabId: number, tagIds: string[] = []): DcSwitchItem => ({
  kind: ObjectKind.DcSwitch,
  id,
  name,
  description: '',
  mandalabId,
  hardwareModelId: m.lannerNca5710,
  tagIds,
  ports: switchPorts(24, () => PortType.Rj45),
  type: 'DC switch',
  ip,
  zoneId: null,
});

const officeSwitch = (
  id: string,
  name: string,
  ip: string,
  mac: string,
  owner: string,
  roomId: string,
): OfficeSwitchItem => ({
  kind: ObjectKind.OfficeSwitch,
  id,
  name,
  description: '',
  mandalabId: null,
  hardwareModelId: m.mikrotikCrs326,
  tagIds: [],
  ports: switchPorts(26, officePortType),
  type: 'Office switch',
  ip,
  mac,
  owner,
  centerIds: [c.networks],
  roomId,
});

const pdu = (id: string, name: string, mandalabId: number): PduItem => ({
  kind: ObjectKind.Pdu,
  id,
  name,
  description: '',
  mandalabId,
  hardwareModelId: m.apcAp8941,
  zoneId: null,
  outlets: emptyOutlets(24),
});

export const fakeDcSwitches: DcSwitchItem[] = [
  dcSwitch(ids.dcSwitch.dcSwR01, 'dc-sw-r01', '10.20.0.11', 4101, [g.critical]),
  dcSwitch(ids.dcSwitch.dcSwR02, 'dc-sw-r02', '10.20.0.12', 4102),
  dcSwitch(ids.dcSwitch.dcSwN01, 'dc-sw-n01', '10.40.0.11', 4201),
];

export const fakeSerialSwitches: SerialSwitchItem[] = [
  {
    kind: ObjectKind.SerialSwitch,
    id: ids.serialSwitch.serR01,
    name: 'ser-r01',
    description: '',
    mandalabId: 4301,
    hardwareModelId: m.mrvLx4016T,
    tagIds: [],
    ports: switchPorts(16, () => PortType.Serial, SERIAL_SPEED),
    type: 'Serial switch',
    zoneId: null,
  },
];

export const fakePdus: PduItem[] = [
  pdu(ids.pdu.pduR01a, 'pdu-r01-a', 4401),
  pdu(ids.pdu.pduR02a, 'pdu-r02-a', 4402),
  pdu(ids.pdu.pduN01a, 'pdu-n01-a', 4403),
];

export const fakeOfficeSwitches: OfficeSwitchItem[] = [
  officeSwitch(ids.officeSwitch.mk3f01, 'mk-3f-01', '10.60.3.2', '48:A9:8A:11:3F:01', 'itzik.b', r.office3F),
  officeSwitch(ids.officeSwitch.mk7f01, 'mk-7f-01', '10.70.7.2', '48:A9:8A:11:7F:01', 'shira.k', r.office7F),
  officeSwitch(ids.officeSwitch.mkSpare01, 'mk-spare-01', '10.60.9.2', '48:A9:8A:11:99:01', 'itzik.b', r.storageB),
];

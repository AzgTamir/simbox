import {
  type Center,
  type DcSwitchItem,
  type DeviceItem,
  type Network,
  type OfficeSwitchItem,
  type PduItem,
  type Role,
  type Project,
  type SerialSwitchItem,
  type Site,
  type Tag,
  type UsbPortItem,
  type UsbSwitchItem,
} from '@simbox/contracts';
import { fakeDevices } from './data/fake-devices';
import { fakeDcSwitches, fakeOfficeSwitches, fakePdus, fakeSerialSwitches } from './data/fake-infrastructure';
import { fakeCenters, fakeNetworks, fakeProjects, fakeSites, fakeTags } from './data/fake-lookups';
import { fakeUsbPorts, fakeUsbSwitches } from './data/fake-usb-switches';
import { fakeRoles, fakeUsers } from './data/fake-users';
import { mirrorLinks } from './fake-links';

export interface FakeMember {
  userName: string;
  role: Role;
}

export interface FakeUser {
  userName: string;
  displayName: string;
  isSysAdmin: boolean;
}

/** Everything the fake SIMS holds. Same lab as the prototype, with demo-ids UUIDs. */
export interface FakeSimsData {
  users: FakeUser[];
  sites: Site[];
  projects: Project[];
  centers: Center[];
  networks: Network[];
  tags: Tag[];
  devices: DeviceItem[];
  officeSwitches: OfficeSwitchItem[];
  dcSwitches: DcSwitchItem[];
  serialSwitches: SerialSwitchItem[];
  pdus: PduItem[];
  usbSwitches: UsbSwitchItem[];
  /** usbSwitchId → its USB ports. */
  usbPorts: Record<string, UsbPortItem[]>;
  /** projectId → who is a member of it, and with which role. */
  roles: Record<string, FakeMember[]>;
  /** Tags a restricted item may still show (the SIMS backend config). Empty in the demo. */
  allowedRestrictedTagIds: string[];
}

/** A fresh copy of the demo lab, with both ends of every cable filled in. */
export function createFakeSimsData(): FakeSimsData {
  const data = structuredClone<FakeSimsData>({
    users: fakeUsers,
    sites: fakeSites,
    projects: fakeProjects,
    centers: fakeCenters,
    networks: fakeNetworks,
    tags: fakeTags,
    devices: fakeDevices,
    officeSwitches: fakeOfficeSwitches,
    dcSwitches: fakeDcSwitches,
    serialSwitches: fakeSerialSwitches,
    pdus: fakePdus,
    usbSwitches: fakeUsbSwitches,
    usbPorts: fakeUsbPorts,
    roles: fakeRoles,
    allowedRestrictedTagIds: [],
  });
  mirrorLinks(data);
  return data;
}

import { Role } from '@simbox/contracts';
import { ids } from '../../../demo/demo-ids';
import { type FakeMember, type FakeUser } from '../fake-sims-data';

/** Who can sign in to the fake (any non-empty password). Project roles come from the members below. */
export const fakeUsers: FakeUser[] = [
  { userName: 'noa.s', displayName: 'noa.s', isSysAdmin: false },
  { userName: 'itzik.b', displayName: 'itzik.b', isSysAdmin: true },
  { userName: 'dana.r', displayName: 'dana.r', isSysAdmin: false },
  { userName: 'omer.l', displayName: 'omer.l', isSysAdmin: false },
  { userName: 'ron.a', displayName: 'ron.a', isSysAdmin: false },
  { userName: 'yael.m', displayName: 'yael.m', isSysAdmin: false },
  /** No project at all: sees only what is public (rooms, racks, infrastructure). */
  { userName: 'guest.v', displayName: 'guest.v', isSysAdmin: false },
];

const { project: p } = ids;

/** Each project's members. noa.s: Developer on Atlas, Admin on Borealis. dana.r: Viewer on Atlas. */
export const fakeRoles: Record<string, FakeMember[]> = {
  [p.atlas]: [
    { userName: 'omer.l', role: Role.Developer },
    { userName: 'noa.s', role: Role.Developer },
    { userName: 'dana.r', role: Role.Viewer },
  ],
  [p.borealis]: [
    { userName: 'noa.s', role: Role.Admin },
    { userName: 'ron.a', role: Role.Developer },
  ],
  [p.cobalt]: [{ userName: 'yael.m', role: Role.Admin }],
};

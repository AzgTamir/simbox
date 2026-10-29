import { AccessObjectType, type ProjectAccessEntry, Role } from '@simbox/contracts';
import { ids } from '../../../demo/demo-ids';
import { type FakeUser } from '../fake-sims-data';

/** Who can sign in to the fake (any non-empty password). Project roles come from the access rows below. */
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

const { access: a, project: p } = ids;
const user = (id: string, objectName: string, role: Role): ProjectAccessEntry => ({
  id,
  objectName,
  objectType: AccessObjectType.User,
  role,
});
const group = (id: string, objectName: string, role: Role): ProjectAccessEntry => ({
  id,
  objectName,
  objectType: AccessObjectType.LdapGroup,
  role,
});

/** SIMS Permission rows per project. noa.s: Developer on Atlas, Admin on Borealis. dana.r: Viewer on Atlas. */
export const fakeAccess: Record<string, ProjectAccessEntry[]> = {
  [p.atlas]: [
    user(a.a1, 'omer.l', Role.Developer),
    user(a.a2, 'noa.s', Role.Developer),
    user(a.a3, 'dana.r', Role.Viewer),
    group(a.a4, 'sim-team', Role.Viewer),
  ],
  [p.borealis]: [
    user(a.a5, 'noa.s', Role.Admin),
    user(a.a6, 'ron.a', Role.Developer),
    group(a.a7, 'infra-ops', Role.Viewer),
  ],
  [p.cobalt]: [user(a.a8, 'yael.m', Role.Admin), group(a.a9, 'qa-center', Role.Developer)],
};

import { RackFace, Role, RuleMessages } from '@simbox/contracts';
import { device, pdu, placement, space, sysAdmin, withRole } from '../../testing/fixtures';
import { type Occupant, type PlacementContext } from '../placement-context';
import { firstFailure } from './index';

/**
 * Drag rules matrix: one row per kind of drag, run through the whole rule chain.
 * Rack R01 (42U): Atlas (p1) owns U1–U20, Borealis (p2) owns U21–U40, U41–U42 belong to no project.
 * Unless a row says otherwise: a Developer on Atlas drags an unconnected, full-depth 1U Atlas device
 * from R01 U5 to R01 U10, front.
 */
const R01 = { id: 'k1', name: 'R01', uHeight: 42 };
const R02 = { id: 'k2', name: 'R02', uHeight: 42 };
const SPACES = [space('k1', 1, 20, 'p1'), space('k1', 21, 20, 'p2'), space('k2', 1, 42, 'p1')];

const base = (over: Partial<PlacementContext> = {}): PlacementContext =>
  placement({
    from: { rackId: 'k1', uPosition: 5, face: RackFace.Front, uHeight: 1 },
    to: { rackId: 'k1', uPosition: 10, face: RackFace.Front },
    toRack: R01,
    spaces: SPACES,
    ...over,
  });

const to = (uPosition: number | null, face = RackFace.Front, rack = R01) => ({
  to: { rackId: rack.id, uPosition, face },
  toRack: rack,
});

const occupant = (over: Partial<Occupant> = {}): Occupant => ({
  objectId: 'other',
  uPosition: 10,
  uHeight: 1,
  face: RackFace.Front,
  isFullDepth: true,
  name: 'sim-other',
  ...over,
});

type Expected = [ruleId: string, message: string] | null;

const rows: [string, Partial<PlacementContext>, Expected][] = [
  // Allowed
  ['move inside my project space', {}, null],
  ['move to my project space in another rack', to(30, RackFace.Front, R02), null],
  ['a cabled item moves inside its rack', { connectionCount: 2 }, null],
  [
    'half-depth items share a U on opposite faces',
    { isFullDepth: false, ...to(10, RackFace.Rear), occupants: [occupant({ isFullDepth: false })] },
    null,
  ],
  ['a 0U item goes on the side strip', { height: 0, ...to(null, RackFace.Side) }, null],
  ['lab setup may use unowned U', { user: sysAdmin(), ...to(41) }, null],
  [
    'the item may overlap where it is now',
    { height: 2, ...to(5), occupants: [occupant({ objectId: 'd1', uPosition: 5 })] },
    null,
  ],

  // item-visible
  [
    'a restricted item',
    { item: { access: 'restricted', data: { id: 'd1', kind: device().kind, owner: 'x', centers: [], tags: [] } } },
    ['item-visible', RuleMessages.notVisible],
  ],

  // edit-rights
  ['a device I may only view', { canEdit: false }, ['edit-rights', RuleMessages.cantChangeDevice]],
  [
    'a PDU I may only view',
    { canEdit: false, item: { access: 'full', data: pdu() } },
    ['edit-rights', RuleMessages.cantMoveItem],
  ],

  // connected-stays
  [
    'a cabled item to another rack',
    { connectionCount: 1, ...to(30, RackFace.Front, R02) },
    ['connected-stays', RuleMessages.connected(1)],
  ],
  [
    'a cabled item taken out of its rack',
    { connectionCount: 3, to: null, toRack: null },
    ['connected-stays', RuleMessages.connected(3)],
  ],
  [
    'a cabled floating item put in a rack',
    { connectionCount: 1, from: null },
    ['connected-stays', RuleMessages.connected(1)],
  ],

  // fits-rack
  ['past the top of the rack', { height: 2, ...to(42) }, ['fits-rack', RuleMessages.doesntFit(2, 'R01', 42)]],
  ['below U1', { ...to(0) }, ['fits-rack', RuleMessages.doesntFit(1, 'R01', 42)]],

  // slot-free
  ['onto a full-depth item', { occupants: [occupant()] }, ['slot-free', RuleMessages.taken(10, 'sim-other')]],
  [
    'full depth against a half-depth item on the other face',
    { ...to(10, RackFace.Rear), occupants: [occupant({ isFullDepth: false })] },
    ['slot-free', RuleMessages.taken(10, 'sim-other')],
  ],
  [
    'half depth onto a half-depth item on the same face',
    { isFullDepth: false, occupants: [occupant({ isFullDepth: false })] },
    ['slot-free', RuleMessages.taken(10, 'sim-other')],
  ],
  [
    'a tall item over part of another item',
    { height: 3, ...to(8), occupants: [occupant({ uPosition: 9, uHeight: 2 })] },
    ['slot-free', RuleMessages.taken(9, 'sim-other')],
  ],
  [
    'onto an item hidden from me',
    { occupants: [occupant({ name: null })] },
    ['slot-free', RuleMessages.taken(10, null)],
  ],

  // rack-space: entering
  ['into another project space', { ...to(25) }, ['rack-space', RuleMessages.spaceOtherProject]],
  ['into unowned U', { ...to(41) }, ['rack-space', RuleMessages.spaceNotAssigned]],
  [
    'across my space into another project space',
    { height: 3, ...to(19) },
    ['rack-space', RuleMessages.spaceOtherProject],
  ],
  [
    'into a project where I only view',
    {
      user: withRole('p1', Role.Developer, {
        projectRoles: [
          { projectId: 'p1', role: Role.Developer },
          { projectId: 'p2', role: Role.Viewer },
        ],
      }),
      ...to(25),
    },
    ['rack-space', RuleMessages.spaceOtherProject],
  ],
  [
    'an Admin on Borealis into Borealis space',
    {
      user: withRole('p2', Role.Admin),
      ...to(25),
      from: { rackId: 'k1', uPosition: 30, face: RackFace.Front, uHeight: 1 },
    },
    null,
  ],

  // rack-space: leaving
  [
    'out of another project space',
    { from: { rackId: 'k1', uPosition: 30, face: RackFace.Front, uHeight: 1 } },
    ['rack-space', RuleMessages.leavingOtherProject],
  ],
  [
    'out of unowned U',
    { from: { rackId: 'k1', uPosition: 41, face: RackFace.Front, uHeight: 1 } },
    ['rack-space', RuleMessages.leavingNotAssigned],
  ],
  ['taking out of my space', { to: null, toRack: null }, null],

  // The first rule that refuses wins
  [
    'restricted and cabled and too tall → item-visible',
    {
      item: { access: 'restricted', data: { id: 'd1', kind: device().kind, owner: 'x', centers: [], tags: [] } },
      connectionCount: 1,
      height: 5,
      ...to(40, RackFace.Front, R02),
    },
    ['item-visible', RuleMessages.notVisible],
  ],
  [
    'view only and cabled → edit-rights',
    { canEdit: false, connectionCount: 1, ...to(30, RackFace.Front, R02) },
    ['edit-rights', RuleMessages.cantChangeDevice],
  ],
  [
    'cabled and too tall → connected-stays',
    { connectionCount: 1, height: 5, ...to(40, RackFace.Front, R02) },
    ['connected-stays', RuleMessages.connected(1)],
  ],
  [
    'too tall and taken → fits-rack',
    { height: 5, ...to(40), occupants: [occupant({ uPosition: 40 })] },
    ['fits-rack', RuleMessages.doesntFit(5, 'R01', 42)],
  ],
  [
    'taken and another project space → slot-free',
    { ...to(25), occupants: [occupant({ uPosition: 25 })] },
    ['slot-free', RuleMessages.taken(25, 'sim-other')],
  ],
];

describe('drag rules matrix', () => {
  it.each(rows)('%s', (_name, over, expected) => {
    const failure = firstFailure(base(over));
    expect(failure ? [failure.ruleId, failure.message] : null).toEqual(expected);
  });
});

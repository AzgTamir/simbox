/**
 * Words users read when a placement is blocked. The API's rules and the web's drag hints both use these,
 * so the two never disagree. They say what is blocked, never which role could do it.
 */
export const RuleMessages = {
  notVisible: "You can't move an item you can't see.",
  cantChangeDevice: 'You can view this device but not change it.',
  cantMoveItem: "You can't move this item.",
  connected: (count: number) =>
    `Unplug its ${count} connection${count === 1 ? '' : 's'} first. Connected items can't leave their rack.`,
  doesntFit: (height: number, rackName: string, rackHeight: number) =>
    `Doesn't fit. It needs ${height}U and ${rackName} has U1–U${rackHeight}.`,
  taken: (u: number, byName: string | null) => `U${u} is taken by ${byName ?? 'a restricted item'}.`,
  spaceOtherProject: 'That space belongs to another project.',
  spaceNotAssigned: "That space isn't assigned to your project.",
  leavingOtherProject: 'It sits in space that belongs to another project.',
  leavingNotAssigned: "It sits in space that isn't assigned to your project.",
  /** Placement validation: the item already sits exactly there. */
  currentSpot: 'Current spot',
} as const;

/** Words for other refusals SimBox makes itself. */
export const SimBoxMessages = {
  roomNotEmpty: 'Only empty rooms can be deleted.',
  rackNotEmpty: 'Only empty racks can be deleted.',
  modelInUse: 'Only unused hardware models can be deleted.',
  spaceOverlaps: 'That range overlaps rack space that is already owned.',
  restricted: "You can't open this item.",
  notFound: 'That item no longer exists.',
  versionConflict: 'Someone changed this a moment ago. Refresh to get the latest, then try again.',
  notAllowed: "You can't do that here.",
  wrongRoomType: "That kind of room can't hold this.",
  simsNotWired: "This part of SimBox isn't connected to SIMS yet.",
  badCredentials: 'Wrong username or password.',
  sessionEnded: 'Your session ended. Sign in again.',
  internal: 'Something went wrong on our side. Nothing was saved.',
  rackTooShort: (topU: number) => `Something sits up to U${topU}. The rack needs at least ${topU}U.`,
} as const;

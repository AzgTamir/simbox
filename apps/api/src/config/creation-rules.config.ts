import { Role, RoomType } from '@simbox/contracts';

/**
 * Who may create (and change) what in SimBox. The lowest role needed, checked against the roles in SIMS `me`.
 * `perProject` = the role on that one project counts, not your highest role.
 * `roomTypes` = the kinds of room that may hold it.
 * Edit this file to change the rules; nothing else needs to change.
 */
export interface CreationRule {
  minRole: Role;
  perProject?: boolean;
  roomTypes?: RoomType[];
}

export const creationRules = {
  site: { minRole: Role.SysAdmin },
  room: {
    [RoomType.Office]: { minRole: Role.Developer },
    [RoomType.Dc]: { minRole: Role.SysAdmin },
    [RoomType.Storage]: { minRole: Role.SysAdmin },
  },
  rack: { minRole: Role.SysAdmin, roomTypes: [RoomType.Dc, RoomType.Storage] },
  officeSwitch: { minRole: Role.Developer, roomTypes: [RoomType.Office, RoomType.Storage] },
  dcSwitch: { minRole: Role.SysAdmin },
  serialSwitch: { minRole: Role.SysAdmin },
  pdu: { minRole: Role.SysAdmin },
  device: { minRole: Role.Developer, perProject: true },
  hardwareModel: { minRole: Role.Developer },
  rackSpace: { minRole: Role.SysAdmin },
  /** Placing items in U that no project owns. */
  unownedRackSpace: { minRole: Role.SysAdmin },
  /** The Permissions page. SIMS makes the real check. */
  projectAccess: { minRole: Role.Admin, perProject: true },
} satisfies Record<string, CreationRule | Record<RoomType, CreationRule>>;

export type CreationRules = typeof creationRules;

/** Rules that are one CreationRule (everything except `room`, which has one per room type). */
export type SimpleRuleKey = {
  [K in keyof CreationRules]: CreationRules[K] extends CreationRule ? K : never;
}[keyof CreationRules];

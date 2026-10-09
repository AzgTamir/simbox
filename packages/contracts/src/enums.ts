/** Every multiple-choice value in SimBox is one of these enums. Add a value here, then one registry entry on each side. */

export enum RoomType {
  Office = 'office',
  Dc = 'dc',
  Storage = 'storage',
}

export enum ObjectKind {
  Device = 'device',
  OfficeSwitch = 'officeSwitch',
  DcSwitch = 'dcSwitch',
  SerialSwitch = 'serialSwitch',
  Pdu = 'pdu',
}

/** Side = a 0U mount on the side strip (PDUs). */
export enum RackFace {
  Front = 'front',
  Rear = 'rear',
  Side = 'side',
}

/** SIMS roles, reused as is. Never shown in the UI outside the Permissions page. */
export enum Role {
  Viewer = 0,
  Developer = 1,
  Admin = 2,
  SysAdmin = 3,
}

/** SIMS Permission.objectType. */
export enum AccessObjectType {
  User = 0,
  LdapGroup = 1,
}

export enum PortType {
  Rj45 = 'rj45',
  Sfp = 'sfp',
  Serial = 'serial',
}

/** Where an item is, worked out by SimBox from its own tables plus the item's links. */
export enum Placement {
  /** Has a RackElevation row. */
  Racked = 'racked',
  /** A device plugged into an office switch. */
  Office = 'office',
  /** A device linked to nothing: not racked, no office switch. */
  Floating = 'floating',
  /** An office switch in its room. */
  Room = 'room',
  /** A DC / serial switch or PDU that isn't racked yet. */
  Unplaced = 'unplaced',
}

export type OfficeMoveMode = 'withDevices' | 'disconnectFirst';

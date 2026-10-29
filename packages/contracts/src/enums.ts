/** Every multiple-choice value in SimBox is one of these enums. Add a value here, then one registry entry on each side. */

/** Rooms hold racks. Office switches have no room. */
export enum RoomType {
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
  /** An office switch, or a device plugged into one. Neither has a room. */
  Office = 'office',
  /** A device linked to nothing: not racked, no office switch. */
  Floating = 'floating',
  /** A DC / serial switch or PDU that isn't racked yet. */
  Unplaced = 'unplaced',
}

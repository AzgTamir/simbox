/** Every multiple-choice value in SimBox is one of these enums. Add a value here, then one registry entry on each side. */

export enum ObjectKind {
  Device = 'device',
  OfficeSwitch = 'officeSwitch',
  DcSwitch = 'dcSwitch',
  SerialSwitch = 'serialSwitch',
  Pdu = 'pdu',
}

/** How the ports (or outlets) of a device, switch or PDU are laid out on its panel. The UI draws the panel from it. */
export enum PortLayout {
  /** Two rows: odd numbers on top, even below, like most switches. */
  OddEvenRows = 'oddEvenRows',
  /** Two rows in order: the first half on top, the rest below. */
  Rows = 'rows',
  /** One row, left to right. */
  Row = 'row',
  /** One column, top to bottom. */
  Column = 'column',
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

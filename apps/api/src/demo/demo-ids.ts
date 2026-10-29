/**
 * Fixed, valid UUIDs for the demo lab, so SimBox's tables and the fake SIMS point at the same things.
 * Names follow the prototype (R01, sim-atlas-03, …). Format: 5b0de000-0000-4000-8000-GGGGNNNNNNNN.
 */
const hex = (value: number, width: number) => value.toString(16).padStart(width, '0');

export const demoId = (group: number, n: number): string => `5b0de000-0000-4000-8000-${hex(group, 4)}${hex(n, 8)}`;

const Group = {
  site: 1,
  project: 2,
  center: 3,
  network: 4,
  tag: 5,
  room: 6,
  rack: 7,
  model: 8,
  device: 9,
  officeSwitch: 10,
  dcSwitch: 11,
  serialSwitch: 12,
  pdu: 13,
  elevation: 14,
  rackSpace: 15,
  access: 16,
} as const;

/** One id per name, numbered in the order given. */
const named = <K extends string>(group: number, names: readonly K[]): Record<K, string> =>
  Object.fromEntries(names.map((name, i) => [name, demoId(group, i + 1)])) as Record<K, string>;

export const ids = {
  site: named(Group.site, ['haifaLab', 'telAvivHq']),
  project: named(Group.project, ['atlas', 'borealis', 'cobalt']),
  center: named(Group.center, ['rdInfra', 'simTeam', 'qaCenter', 'networks']),
  network: named(Group.network, ['labMgmt', 'simData', 'officeLan', 'qaIsolated']),
  tag: named(Group.tag, ['gpu', 'loaner', 'critical', 'burnIn']),
  /** office3F and office7F are no longer rooms (office switches have none); kept so the other ids stay the same. */
  room: named(Group.room, ['dc1', 'storageB', 'office3F', 'dcNorth', 'office7F']),
  rack: named(Group.rack, ['R01', 'R02', 'ShelfS1', 'N01']),
  model: named(Group.model, [
    'dellR650',
    'dellR750',
    'supermicro6029P',
    'supermicro6049P',
    'lannerNca5710',
    'mrvLx4016T',
    'mikrotikCrs326',
    'apcAp8941',
  ]),
  device: named(Group.device, [
    'simAtlas01',
    'simAtlas02',
    'simAtlas03',
    'srvCobalt01',
    'storage01',
    'srvBor01',
    'srvBor02',
    'simCobalt02',
    'simSpare07',
    'simAtlas09',
    'simAtlas05',
    'labPc11',
    'simBor07',
    'laptopSim01',
    'devBox22',
    'ws14',
    'simAtlas11',
    'qaRig03',
  ]),
  officeSwitch: named(Group.officeSwitch, ['mk3f01', 'mk7f01', 'mkSpare01']),
  dcSwitch: named(Group.dcSwitch, ['dcSwR01', 'dcSwR02', 'dcSwN01']),
  serialSwitch: named(Group.serialSwitch, ['serR01']),
  pdu: named(Group.pdu, ['pduR01a', 'pduR02a', 'pduN01a']),
  elevation: named(Group.elevation, [
    'e1',
    'e2',
    'e3',
    'e4',
    'e5',
    'e6',
    'e7',
    'e8',
    'e9',
    'e10',
    'e11',
    'e12',
    'e13',
    'e14',
    'e15',
    'e16',
    'e17',
  ]),
  rackSpace: named(Group.rackSpace, ['o1', 'o2', 'o3', 'o4', 'o5']),
  access: named(Group.access, ['a1', 'a2', 'a3', 'a4', 'a5', 'a6', 'a7', 'a8', 'a9']),
};

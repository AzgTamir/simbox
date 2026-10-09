/* SimBox prototype — fake data. Shapes mirror the planned entities; values are examples only. */
(function () {
  const Role = { Viewer: 0, Developer: 1, Admin: 2, SysAdmin: 3 };
  const RoleName = ['Viewer', 'Developer', 'Admin', 'SysAdmin'];
  const RoomType = { Office: 'office', Dc: 'dc', Storage: 'storage' };
  const ObjectKind = { Device: 'device', OfficeSwitch: 'officeSwitch', DcSwitch: 'dcSwitch', SerialSwitch: 'serialSwitch', Pdu: 'pdu' };
  const RackFace = { Front: 'front', Rear: 'rear', Side: 'side' };
  const PortType = { Rj45: 'rj45', Sfp: 'sfp', Serial: 'serial' };

  /* The signed-in user, as your API's `me` returns it (from the JWT). */
  const me = { id: 'noa.s', label: 'noa.s', isSysAdmin: false, roles: { p2: Role.Admin, p1: Role.Developer } };

  const projects = [
    { id: 'p1', name: 'Atlas' },
    { id: 'p2', name: 'Borealis' },
    { id: 'p3', name: 'Cobalt' },
  ];

  const centers = [
    { id: 'c1', name: 'R&D Infra' },
    { id: 'c2', name: 'Sim Team' },
    { id: 'c3', name: 'QA Center' },
    { id: 'c4', name: 'Networks' },
  ];

  const networks = [
    { id: 'n1', name: 'LAB-MGMT' },
    { id: 'n2', name: 'SIM-DATA' },
    { id: 'n3', name: 'OFFICE-LAN' },
    { id: 'n4', name: 'QA-ISOLATED' },
  ];

  const tags = [
    { id: 'g1', name: 'gpu' },
    { id: 'g2', name: 'loaner' },
    { id: 'g3', name: 'critical' },
    { id: 'g4', name: 'burn-in' },
  ];

  const sites = [
    { id: 's1', name: 'Haifa Lab' },
    { id: 's2', name: 'Tel Aviv HQ' },
  ];

  const rooms = [
    { id: 'r1', name: 'DC-1', siteId: 's1', roomType: RoomType.Dc },
    { id: 'r2', name: 'Storage B', siteId: 's1', roomType: RoomType.Storage },
    { id: 'r3', name: 'Office 3F', siteId: 's1', roomType: RoomType.Office },
    { id: 'r4', name: 'DC-North', siteId: 's2', roomType: RoomType.Dc },
    { id: 'r5', name: 'Office 7F', siteId: 's2', roomType: RoomType.Office },
  ];

  const racks = [
    { id: 'k1', name: 'R01', roomId: 'r1', uHeight: 42, description: 'Sim farm, row A' },
    { id: 'k2', name: 'R02', roomId: 'r1', uHeight: 42, description: 'Shared servers, row A' },
    { id: 'k3', name: 'Shelf S1', roomId: 'r2', uHeight: 24, description: 'Spares shelf' },
    { id: 'k4', name: 'N01', roomId: 'r4', uHeight: 42, description: 'North row' },
  ];

  /* HardwareModel: one catalog for devices, switches and PDUs. */
  const hardwareModels = [
    { id: 't1', manufacturer: 'Dell', model: 'PowerEdge R650', kind: ObjectKind.Device, uHeight: 1, isFullDepth: true, description: '1U compute', portCount: 4, outletCount: null },
    { id: 't2', manufacturer: 'Dell', model: 'PowerEdge R750', kind: ObjectKind.Device, uHeight: 2, isFullDepth: true, description: '2U compute', portCount: 4, outletCount: null },
    { id: 't8', manufacturer: 'Supermicro', model: 'SYS-6029P', kind: ObjectKind.Device, uHeight: 2, isFullDepth: false, description: 'Short-depth sim box', portCount: 2, outletCount: null },
    { id: 't9', manufacturer: 'Supermicro', model: 'SSG-6049P', kind: ObjectKind.Device, uHeight: 4, isFullDepth: true, description: '4U storage chassis', portCount: 2, outletCount: null },
    { id: 't4', manufacturer: 'Lanner', model: 'NCA-5710', kind: ObjectKind.DcSwitch, uHeight: 1, isFullDepth: true, description: 'DC switch', portCount: 24, outletCount: null },
    { id: 't5', manufacturer: 'MRV', model: 'LX-4016T', kind: ObjectKind.SerialSwitch, uHeight: 1, isFullDepth: false, description: 'Serial console server', portCount: 16, outletCount: null },
    { id: 't6', manufacturer: 'Mikrotik', model: 'CRS326-24G-2S+', kind: ObjectKind.OfficeSwitch, uHeight: 1, isFullDepth: false, description: 'Office switch, 24 RJ45 + 2 SFP', portCount: 26, outletCount: null },
    { id: 't7', manufacturer: 'APC', model: 'AP8941', kind: ObjectKind.Pdu, uHeight: 0, isFullDepth: false, description: '0U switched PDU', portCount: null, outletCount: 24 },
  ];

  /* Infrastructure: no project, so always visible. */
  const infra = [
    { id: 'sw-dc-01', kind: ObjectKind.DcSwitch, name: 'dc-sw-r01', modelId: 't4', tags: ['g3'], ip: '10.20.0.11', portCount: 24, mandalabId: 4101 },
    { id: 'sw-dc-02', kind: ObjectKind.DcSwitch, name: 'dc-sw-r02', modelId: 't4', tags: [], ip: '10.20.0.12', portCount: 24, mandalabId: 4102 },
    { id: 'sw-dc-n1', kind: ObjectKind.DcSwitch, name: 'dc-sw-n01', modelId: 't4', tags: [], ip: '10.40.0.11', portCount: 24, mandalabId: 4201 },
    { id: 'sw-ser-01', kind: ObjectKind.SerialSwitch, name: 'ser-r01', modelId: 't5', tags: [], portCount: 16, mandalabId: 4301 },
    { id: 'pdu-r01a', kind: ObjectKind.Pdu, name: 'pdu-r01-a', modelId: 't7', outletsAmount: 24, mandalabId: 4401 },
    { id: 'pdu-r02a', kind: ObjectKind.Pdu, name: 'pdu-r02-a', modelId: 't7', outletsAmount: 24, mandalabId: 4402 },
    { id: 'pdu-n01a', kind: ObjectKind.Pdu, name: 'pdu-n01-a', modelId: 't7', outletsAmount: 24, mandalabId: 4403 },
    { id: 'sw-of-3f', kind: ObjectKind.OfficeSwitch, name: 'mk-3f-01', modelId: 't6', tags: [], ip: '10.60.3.2', mac: '48:A9:8A:11:3F:01', owner: 'itzik.b', centers: ['c4'], roomId: 'r3', portCount: 26 },
    { id: 'sw-of-7f', kind: ObjectKind.OfficeSwitch, name: 'mk-7f-01', modelId: 't6', tags: [], ip: '10.70.7.2', mac: '48:A9:8A:11:7F:01', owner: 'shira.k', centers: ['c4'], roomId: 'r5', portCount: 26 },
    { id: 'sw-of-st', kind: ObjectKind.OfficeSwitch, name: 'mk-spare-01', modelId: 't6', tags: [], ip: '10.60.9.2', mac: '48:A9:8A:11:99:01', owner: 'itzik.b', centers: ['c4'], roomId: 'r2', portCount: 26 },
  ];

  const p = (n, name, networkId, conn, extra) => Object.assign({ n, name, networkId, conn, connectedTime: conn ? '2026-08-14' : null, creator: conn ? 'itzik.b' : null, mac: null }, extra || {});

  const devices = [
    { id: 'd1', name: 'sim-atlas-01', projectId: 'p1', creator: 'omer.l', centers: ['c2'], tags: ['g1'], modelId: 't8', isPrivate: true, claimedTime: '2026-09-28', mandalabId: 9001, description: 'GPU sim node',
      ports: [p(1, 'eth0', 'n1', { switchId: 'sw-dc-01', port: 3 }, { mac: '3C:EC:EF:10:00:01' }), p(2, 'eth1', 'n2', { switchId: 'sw-dc-01', port: 4 }, { mac: '3C:EC:EF:10:00:02' })],
      outlets: [{ pduId: 'pdu-r01a', outlet: 1 }, { pduId: 'pdu-r01a', outlet: 2 }], serial: { switchId: 'sw-ser-01', port: 2, speed: 115200 } },
    { id: 'd2', name: 'sim-atlas-02', projectId: 'p1', creator: 'noa.s', centers: ['c2'], tags: [], modelId: 't8', isPrivate: false, claimedTime: '2026-09-21', mandalabId: 9002, description: '',
      ports: [p(1, 'eth0', 'n1', { switchId: 'sw-dc-01', port: 5 }), p(2, 'eth1', 'n2', null)], outlets: [{ pduId: 'pdu-r01a', outlet: 3 }], serial: null },
    { id: 'd5', name: 'sim-atlas-03', projectId: 'p1', creator: 'omer.l', centers: ['c2'], tags: ['g4'], modelId: 't1', isPrivate: false, claimedTime: '2026-09-30', mandalabId: 9005, description: 'Burn-in, not cabled yet',
      ports: [p(1, 'eth0', 'n2', null), p(2, 'eth1', null, null)], outlets: [], serial: null },
    { id: 'd3', name: 'srv-cobalt-01', projectId: 'p3', creator: 'yael.m', centers: ['c3'], tags: ['g3'], modelId: 't2', isPrivate: true, claimedTime: '2026-07-02', mandalabId: 9003, description: 'QA regression server',
      ports: [p(1, 'eth0', 'n4', { switchId: 'sw-dc-01', port: 7 }), p(2, 'eth1', 'n4', { switchId: 'sw-dc-01', port: 8 })], outlets: [{ pduId: 'pdu-r01a', outlet: 5 }, { pduId: 'pdu-r01a', outlet: 6 }], serial: null },
    { id: 'd4', name: 'storage-01', projectId: null, creator: 'itzik.b', centers: ['c1'], tags: [], modelId: 't9', isPrivate: false, claimedTime: null, mandalabId: 9004, description: 'Shared NAS, not cabled',
      ports: [p(1, 'eth0', 'n1', null), p(2, 'eth1', 'n1', null)], outlets: [], serial: null },
    { id: 'd6', name: 'srv-bor-01', projectId: 'p2', creator: 'noa.s', centers: ['c1'], tags: [], modelId: 't1', isPrivate: false, claimedTime: '2026-09-12', mandalabId: 9006, description: '',
      ports: [p(1, 'eth0', 'n1', { switchId: 'sw-dc-02', port: 2 })], outlets: [{ pduId: 'pdu-r02a', outlet: 1 }], serial: null },
    { id: 'd7', name: 'srv-bor-02', projectId: 'p2', creator: 'ron.a', centers: ['c1'], tags: ['g3'], modelId: 't2', isPrivate: false, claimedTime: '2026-08-30', mandalabId: 9007, description: 'Build server',
      ports: [p(1, 'eth0', 'n1', { switchId: 'sw-dc-02', port: 3 }), p(2, 'eth1', 'n2', { switchId: 'sw-dc-02', port: 4 })], outlets: [{ pduId: 'pdu-r02a', outlet: 2 }, { pduId: 'pdu-r02a', outlet: 3 }], serial: null },
    { id: 'd8', name: 'sim-cobalt-02', projectId: 'p3', creator: 'yael.m', centers: ['c3'], tags: [], modelId: 't8', isPrivate: false, claimedTime: '2026-09-25', mandalabId: 9008, description: '',
      ports: [p(1, 'eth0', 'n4', { switchId: 'sw-dc-02', port: 9 })], outlets: [], serial: null },
    { id: 'd9', name: 'sim-spare-07', projectId: null, creator: 'itzik.b', centers: ['c1'], tags: ['g2'], modelId: 't8', isPrivate: false, claimedTime: null, mandalabId: 9009, description: 'Spare, ready to lend',
      ports: [p(1, 'eth0', null, null), p(2, 'eth1', null, null)], outlets: [], serial: null },
    { id: 'd10', name: 'sim-atlas-09', projectId: 'p1', creator: 'omer.l', centers: ['c2'], tags: [], modelId: 't8', isPrivate: false, claimedTime: '2026-09-18', mandalabId: 9010, description: '',
      ports: [p(1, 'eth0', 'n1', { switchId: 'sw-dc-n1', port: 1 }), p(2, 'eth1', null, null)], outlets: [], serial: null },
    { id: 'd11', name: 'sim-atlas-05', projectId: 'p1', creator: 'omer.l', centers: ['c2'], tags: ['g2'], modelId: 't8', isPrivate: false, claimedTime: '2026-09-29', mandalabId: 9011, description: 'Waiting for a rack slot',
      ports: [p(1, 'eth0', null, null), p(2, 'eth1', null, null)], outlets: [], serial: null },
    { id: 'd12', name: 'lab-pc-11', projectId: null, creator: 'dana.r', centers: ['c3'], tags: [], modelId: null, uHeight: 1, isPrivate: false, claimedTime: null, mandalabId: null, description: 'Created from scratch',
      ports: [p(1, 'eth0', null, null)], outlets: [], serial: null },
    { id: 'd13', name: 'sim-bor-07', projectId: 'p2', creator: 'noa.s', centers: ['c1'], tags: [], modelId: 't8', isPrivate: false, claimedTime: '2026-09-27', mandalabId: 9013, description: '',
      ports: [p(1, 'eth0', null, null), p(2, 'eth1', null, null)], outlets: [], serial: null },
    { id: 'd14', name: 'laptop-sim-01', projectId: 'p1', creator: 'dana.r', centers: ['c2'], tags: [], modelId: null, uHeight: 1, isPrivate: false, claimedTime: '2026-09-15', mandalabId: null, description: 'Desk rig',
      ports: [p(1, 'eth0', 'n3', { switchId: 'sw-of-3f', port: 5 }, { mac: 'F8:4D:89:22:01:AA' })], outlets: [], serial: null },
    { id: 'd15', name: 'dev-box-22', projectId: 'p3', creator: 'yael.m', centers: ['c3'], tags: [], modelId: null, uHeight: 1, isPrivate: false, claimedTime: '2026-09-02', mandalabId: null, description: '',
      ports: [p(1, 'eth0', 'n3', { switchId: 'sw-of-3f', port: 6 })], outlets: [], serial: null },
    { id: 'd16', name: 'ws-14', projectId: null, creator: 'itzik.b', centers: ['c4'], tags: [], modelId: null, uHeight: 1, isPrivate: false, claimedTime: null, mandalabId: null, description: 'Shared workstation',
      ports: [p(1, 'eth0', 'n3', { switchId: 'sw-of-3f', port: 12 })], outlets: [], serial: null },
    { id: 'd17', name: 'sim-atlas-11', projectId: 'p1', creator: 'omer.l', centers: ['c2'], tags: [], modelId: 't8', isPrivate: false, claimedTime: '2026-09-26', mandalabId: 9017, description: '',
      ports: [p(1, 'eth0', 'n3', { switchId: 'sw-of-7f', port: 2 }), p(2, 'eth1', null, null)], outlets: [], serial: null },
    { id: 'd18', name: 'qa-rig-03', projectId: 'p3', creator: 'yael.m', centers: ['c3'], tags: [], modelId: 't8', isPrivate: false, claimedTime: '2026-09-10', mandalabId: 9018, description: '',
      ports: [p(1, 'eth0', null, null)], outlets: [], serial: null },
  ].map((d) => Object.assign({ kind: ObjectKind.Device }, d));

  /* RackElevation rows (SimBox table). u = lowest U the item covers. side = 0U strip. */
  const elevations = [
    { id: 'e1', rackId: 'k1', objectId: 'sw-dc-01', u: 42, h: 1, face: RackFace.Front, version: 1 },
    { id: 'e2', rackId: 'k1', objectId: 'sw-ser-01', u: 41, h: 1, face: RackFace.Front, version: 1 },
    { id: 'e3', rackId: 'k1', objectId: 'd1', u: 36, h: 2, face: RackFace.Front, version: 3 },
    { id: 'e4', rackId: 'k1', objectId: 'd2', u: 34, h: 2, face: RackFace.Front, version: 1 },
    { id: 'e5', rackId: 'k1', objectId: 'd5', u: 33, h: 1, face: RackFace.Front, version: 1 },
    { id: 'e6', rackId: 'k1', objectId: 'd3', u: 28, h: 2, face: RackFace.Front, version: 2 },
    { id: 'e7', rackId: 'k1', objectId: 'd4', u: 10, h: 4, face: RackFace.Front, version: 1 },
    { id: 'e8', rackId: 'k1', objectId: 'pdu-r01a', u: null, h: 0, face: RackFace.Side, version: 1 },
    { id: 'e9', rackId: 'k2', objectId: 'sw-dc-02', u: 42, h: 1, face: RackFace.Front, version: 1 },
    { id: 'e10', rackId: 'k2', objectId: 'd6', u: 20, h: 1, face: RackFace.Front, version: 1 },
    { id: 'e11', rackId: 'k2', objectId: 'd7', u: 17, h: 2, face: RackFace.Front, version: 1 },
    { id: 'e12', rackId: 'k2', objectId: 'd8', u: 12, h: 2, face: RackFace.Front, version: 1 },
    { id: 'e13', rackId: 'k2', objectId: 'pdu-r02a', u: null, h: 0, face: RackFace.Side, version: 1 },
    { id: 'e14', rackId: 'k3', objectId: 'd9', u: 5, h: 2, face: RackFace.Front, version: 1 },
    { id: 'e15', rackId: 'k4', objectId: 'sw-dc-n1', u: 42, h: 1, face: RackFace.Front, version: 1 },
    { id: 'e16', rackId: 'k4', objectId: 'd10', u: 30, h: 2, face: RackFace.Front, version: 1 },
    { id: 'e17', rackId: 'k4', objectId: 'pdu-n01a', u: null, h: 0, face: RackFace.Side, version: 1 },
  ];

  /* RackSlotOwnership rows (SimBox table). Owned by a project only. */
  const rackSpace = [
    { id: 'o1', rackId: 'k1', startU: 32, height: 8, projectId: 'p1', note: 'Atlas sim farm' },
    { id: 'o2', rackId: 'k1', startU: 26, height: 6, projectId: 'p3', note: 'QA regression' },
    { id: 'o3', rackId: 'k2', startU: 14, height: 10, projectId: 'p2', note: 'Borealis build' },
    { id: 'o4', rackId: 'k2', startU: 10, height: 4, projectId: 'p3', note: '' },
    { id: 'o5', rackId: 'k4', startU: 24, height: 12, projectId: 'p1', note: 'Atlas north' },
  ];

  const projectAccess = {
    p1: [
      { id: 'a1', objectName: 'omer.l', objectType: 'User', role: Role.Developer },
      { id: 'a2', objectName: 'noa.s', objectType: 'User', role: Role.Developer },
      { id: 'a3', objectName: 'dana.r', objectType: 'User', role: Role.Viewer },
      { id: 'a4', objectName: 'sim-team', objectType: 'LdapGroup', role: Role.Viewer },
    ],
    p2: [
      { id: 'a5', objectName: 'noa.s', objectType: 'User', role: Role.Admin },
      { id: 'a6', objectName: 'ron.a', objectType: 'User', role: Role.Developer },
      { id: 'a7', objectName: 'infra-ops', objectType: 'LdapGroup', role: Role.Viewer },
    ],
    p3: [
      { id: 'a8', objectName: 'yael.m', objectType: 'User', role: Role.Admin },
      { id: 'a9', objectName: 'qa-center', objectType: 'LdapGroup', role: Role.Developer },
    ],
  };

  window.SB = {
    enums: { Role, RoleName, RoomType, ObjectKind, RackFace, PortType },
    me, projects, centers, networks, tags, sites, rooms, racks, hardwareModels,
    objects: [...infra, ...devices], elevations, rackSpace, projectAccess,
    /* Lives in YOUR backend config; restricted items only carry these tags. Empty for now. */
    allowedRestrictedTags: [],
  };
})();

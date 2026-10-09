import { ObjectKind, PortType, Role } from '@simbox/contracts';
import { device, pdu, sysAdmin, user, withRole } from '../testing/fixtures';
import { ObjectKindRegistry } from './object-kind.registry';

describe('ObjectKindRegistry', () => {
  const kinds = new ObjectKindRegistry();

  it('has a handler for every kind', () => {
    for (const kind of Object.values(ObjectKind)) expect(kinds.get(kind).kind).toBe(kind);
  });

  it('never racks office switches', () => {
    expect(kinds.get(ObjectKind.OfficeSwitch).rackable).toBe(false);
    expect(kinds.get(ObjectKind.Pdu).defaultHeight).toBe(0);
  });

  it('lets project members with Developer change project devices', () => {
    expect(kinds.canEdit(withRole('p1', Role.Developer), device())).toBe(true);
    expect(kinds.canEdit(withRole('p1', Role.Viewer), device())).toBe(false);
    expect(kinds.canEdit(withRole('p2', Role.Admin), device())).toBe(false);
  });

  it('uses the creation rule for items without a project', () => {
    expect(kinds.canEdit(withRole('p2', Role.Developer), device({ projectId: null }))).toBe(true);
    expect(kinds.canEdit(withRole('p2', Role.Admin), pdu())).toBe(false);
    expect(kinds.canEdit(sysAdmin(), pdu())).toBe(true);
    expect(kinds.canEdit(user(), device({ projectId: null }))).toBe(false);
  });

  it('counts ports, outlets and the serial link of a device', () => {
    const cabled = device({
      ports: [
        {
          portNumber: 1,
          name: 'eth0',
          networkId: null,
          macAnnotation: null,
          creator: null,
          connectedTime: null,
          switchPort: { switchKind: ObjectKind.DcSwitch, switchId: 's1', portNumber: 3 },
        },
        {
          portNumber: 2,
          name: 'eth1',
          networkId: null,
          macAnnotation: null,
          creator: null,
          connectedTime: null,
          switchPort: null,
        },
      ],
      outlets: [
        { pduId: 'pdu1', outletNumber: 1 },
        { pduId: 'pdu1', outletNumber: 2 },
      ],
      serial: { serialSwitchId: 'ser1', portNumber: 4, speed: 9600 },
    });
    expect(kinds.connectionCount(cabled)).toBe(4);
    expect(kinds.farEnds(cabled)).toEqual([
      { kind: ObjectKind.DcSwitch, id: 's1' },
      { kind: ObjectKind.Pdu, id: 'pdu1' },
      { kind: ObjectKind.SerialSwitch, id: 'ser1' },
    ]);
  });

  it('counts links on switches and PDUs', () => {
    expect(
      kinds.connectionCount(
        pdu({
          outlets: [
            { outletNumber: 1, deviceId: 'd1' },
            { outletNumber: 2, deviceId: null },
          ],
        }),
      ),
    ).toBe(1);
    const sw = {
      kind: ObjectKind.DcSwitch as const,
      id: 's1',
      name: 'sw',
      description: '',
      mandalabId: null,
      hardwareModelId: null,
      tagIds: [],
      type: '',
      ip: '',
      zoneId: null,
      ports: [
        { portNumber: 1, type: PortType.Rj45, link: { deviceId: 'd1', devicePortNumber: 1 }, speed: null },
        { portNumber: 2, type: PortType.Rj45, link: null, speed: null },
      ],
    };
    expect(kinds.connectionCount(sw)).toBe(1);
    expect(kinds.farEnds(sw)).toEqual([{ kind: ObjectKind.Device, id: 'd1' }]);
  });
});

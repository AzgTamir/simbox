import { ObjectKind, PortType } from '@simbox/contracts';
import { device, pdu } from '../testing/fixtures';
import { ObjectKindRegistry } from './object-kind.registry';

describe('ObjectKindRegistry', () => {
  const kinds = new ObjectKindRegistry();

  it('has a handler for every kind', () => {
    for (const kind of Object.values(ObjectKind)) expect(kinds.get(kind).kind).toBe(kind);
  });

  it('treats a PDU without a model as a 0U side mount', () => {
    expect(kinds.get(ObjectKind.Pdu).defaultHeight).toBe(0);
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
      customFields: [],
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

import { ObjectKind } from '../enums';
import { type PduItem } from './pdu';
import { summarize } from './item';

describe('summarize', () => {
  it('keeps only id, kind, name and hardware model', () => {
    const pdu: PduItem = {
      kind: ObjectKind.Pdu,
      id: 'p1',
      name: 'pdu-r01-a',
      description: 'left strip',
      mandalabId: 7,
      hardwareModelId: null,
      zoneId: 'z1',
      customFields: [{ name: 'note', value: 'x' }],
      outlets: [{ outletNumber: 1, deviceId: 'd1' }],
    };
    expect(summarize(pdu)).toEqual({ id: 'p1', kind: ObjectKind.Pdu, name: 'pdu-r01-a', hardwareModelId: null });
  });
});

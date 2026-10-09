import { type DeviceItem, ObjectKind, type PduItem } from '@simbox/contracts';
import { editPatch, editValuesOf } from './editPatch';

const device: DeviceItem = {
  kind: ObjectKind.Device,
  id: 'd1',
  name: 'sim-atlas-01',
  description: 'Atlas test box',
  mandalabId: null,
  projectId: 'p1',
  creator: 'noa.s',
  claimedTime: null,
  isPrivate: true,
  centerIds: ['c1'],
  tagIds: ['t1'],
  hardwareModelId: 'm1',
  ports: [],
  outlets: [],
  serial: null,
};

describe('editPatch', () => {
  it('sends only what changed', () => {
    const v = editValuesOf(device);
    expect(editPatch(device, v)).toEqual({});
    expect(editPatch(device, { ...v, tagIds: ['t1', 't9'], projectId: 'p2' })).toEqual({
      tagIds: ['t1', 't9'],
      projectId: 'p2',
    });
    expect(editPatch(device, { ...v, projectId: '' })).toEqual({ projectId: null });
  });

  it('ignores tag order', () => {
    const d = { ...device, tagIds: ['a', 'b'] };
    expect(editPatch(d, { ...editValuesOf(d), tagIds: ['b', 'a'] })).toEqual({});
  });

  it('never sends fields the kind does not have', () => {
    const pdu: PduItem = {
      kind: ObjectKind.Pdu,
      id: 'p',
      name: 'pdu-a',
      description: '',
      mandalabId: null,
      hardwareModelId: null,
      zoneId: null,
      outlets: [],
    };
    expect(editPatch(pdu, { ...editValuesOf(pdu), name: 'pdu-b', projectId: 'p1', tagIds: ['t1'] })).toEqual({
      name: 'pdu-b',
    });
  });
});

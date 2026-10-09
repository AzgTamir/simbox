import { ObjectKind, RackFace } from '@simbox/contracts';
import { R01 } from '../../test/fixtures';
import { placeFailedTitle, placeMessage } from './placeMessage';
import { type PlaceSubject } from './subject';
import { placementCall } from './usePlaceItem';

const racked: PlaceSubject = {
  kind: ObjectKind.Device,
  id: 'd3',
  name: 'sim-atlas-03',
  h: 2,
  isFullDepth: true,
  connectionCount: 0,
  hardwareModelId: 'm1',
  from: R01.items[0].elevation,
};
const to = { rackId: 'k1', rackName: 'R01', uPosition: 38, face: RackFace.Front };

describe('placement words', () => {
  it('says where it went', () => {
    expect(placeMessage({ ...racked, h: 1 }, to)).toBe('sim-atlas-03 moved to R01 U38.');
    expect(placeMessage(racked, { ...to, face: RackFace.Rear })).toBe('sim-atlas-03 moved to R01 U38–U39 rear.');
    expect(
      placeMessage({ kind: ObjectKind.Pdu, name: 'pdu-a', h: 0 }, { ...to, uPosition: null, face: RackFace.Side }),
    ).toBe('pdu-a moved to R01 side strip.');
  });

  it('says where a device went when it left the rack', () => {
    expect(placeMessage(racked, null)).toBe('sim-atlas-03 is out of the rack. Find it in Floating devices.');
    expect(placeMessage({ ...racked, kind: ObjectKind.Pdu, name: 'pdu-a' }, null)).toBe('pdu-a is out of the rack.');
    expect(placeFailedTitle(racked, null)).toBe("Couldn't take sim-atlas-03 out of the rack");
  });
});

describe('placementCall', () => {
  it('moves a racked item with its version', () => {
    expect(placementCall(racked, to)).toEqual({
      action: 'move',
      elevationId: 'e3',
      body: { rackId: 'k1', uPosition: 38, face: RackFace.Front, version: 1 },
    });
  });

  it('takes it out with its version', () => {
    expect(placementCall(racked, null)).toEqual({ action: 'remove', elevationId: 'e3', version: 1 });
  });

  it('places an unracked item; height only when it has no model', () => {
    expect(placementCall({ ...racked, from: null }, to)).toEqual({
      action: 'place',
      body: { rackId: 'k1', uPosition: 38, face: RackFace.Front, objectKind: ObjectKind.Device, objectId: 'd3' },
    });
    expect(placementCall({ ...racked, from: null, hardwareModelId: null }, to)).toMatchObject({ body: { uHeight: 2 } });
  });
});

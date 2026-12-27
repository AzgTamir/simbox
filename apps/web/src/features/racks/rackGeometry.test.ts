import { ObjectKind, RackFace, type RackViewDto, type RackViewItem } from '@simbox/contracts';
import { freeOnFace, itemStyle, showsOnFace } from './rackGeometry';

const entry = (uPosition: number | null, uHeight: number, face: RackFace, isFullDepth: boolean): RackViewItem => ({
  elevation: {
    id: `e${uPosition}${face}`,
    rackId: 'k1',
    objectKind: ObjectKind.Device,
    objectId: 'd',
    uPosition,
    uHeight,
    face,
  },
  isFullDepth,
  connectionCount: 0,
  item: { access: 'full', data: { id: 'd', kind: ObjectKind.Device, name: 'd', hardwareModelId: null } },
});

const rack = (items: RackViewItem[]): RackViewDto => ({
  rack: { id: 'k1', name: 'R01', roomId: 'r1', uHeight: 10, description: null, itemCount: items.length },
  items,
});

describe('rack geometry', () => {
  it('shows an item on its own face, and a full-depth one on the other face too', () => {
    expect(showsOnFace(entry(1, 1, RackFace.Front, false), RackFace.Front)).toBe(true);
    expect(showsOnFace(entry(1, 1, RackFace.Front, false), RackFace.Rear)).toBe(false);
    expect(showsOnFace(entry(1, 1, RackFace.Front, true), RackFace.Rear)).toBe(true);
  });

  it('never shows side mounts or items without a position in the U area', () => {
    expect(showsOnFace(entry(1, 1, RackFace.Side, true), RackFace.Front)).toBe(false);
    expect(showsOnFace(entry(null, 1, RackFace.Front, true), RackFace.Front)).toBe(false);
  });

  it('counts free U per face, counting overlapping U once', () => {
    const view = rack([
      entry(1, 2, RackFace.Front, false),
      entry(2, 2, RackFace.Front, true),
      entry(8, 1, RackFace.Rear, false),
      entry(null, 0, RackFace.Side, false),
    ]);
    expect(freeOnFace(view, RackFace.Front)).toBe(7);
    expect(freeOnFace(view, RackFace.Rear)).toBe(7);
    expect(freeOnFace(rack([]), RackFace.Front)).toBe(10);
  });

  it('places an item from the top of the rack, 2px shorter than its range', () => {
    expect(itemStyle(42, 33, 2)).toEqual({ top: 'calc(var(--u) * 8)', height: 'calc(var(--u) * 2 - 2px)' });
    expect(itemStyle(42, 42, 1)).toEqual({ top: 'calc(var(--u) * 0)', height: 'calc(var(--u) * 1 - 2px)' });
  });
});

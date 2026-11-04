import { ObjectKind, RackFace } from '@simbox/contracts';
import { type RackOccupant } from '../core/rack-contents.loader';
import { type Rack, type RackElevation } from '../database/entities';
import { ObjectKindRegistry } from '../object-kinds/object-kind.registry';
import { device } from '../testing/fixtures';
import { RackViewComposer } from './rack-view.composer';

const rack: Rack = { id: 'k1', name: 'R01', roomId: 'r1', uHeight: 42, description: null };

const elevation = (objectId: string, uPosition: number): RackElevation => ({
  id: `e-${objectId}`,
  rackId: 'k1',
  objectKind: ObjectKind.Device,
  objectId,
  uPosition,
  uHeight: 1,
  face: RackFace.Front,
  version: 1,
});

const occupants: RackOccupant[] = [
  {
    elevation: elevation('d1', 33),
    view: { access: 'full', data: device({ outlets: [{ pduId: 'pdu1', outletNumber: 3 }] }) },
    model: null,
    isFullDepth: true,
  },
  {
    elevation: elevation('d9', 27),
    view: { access: 'restricted', data: { id: 'd9', kind: ObjectKind.Device, owner: 'dana.r', centers: [], tags: [] } },
    model: null,
    isFullDepth: true,
  },
];

describe('RackViewComposer', () => {
  const contents = { load: jest.fn(async () => new Map([['k1', occupants]])) };
  const composer = new RackViewComposer(contents as never, new ObjectKindRegistry());

  it('builds one view per rack in one load', async () => {
    const [view] = await composer.compose([rack]);
    expect(contents.load).toHaveBeenCalledWith(['k1']);
    expect(view.rack).toEqual({ ...rack, itemCount: 2 });
  });

  it('shows hidden items without their details', async () => {
    const [view] = await composer.compose([rack]);
    const [mine, hidden] = view.items;
    expect(mine).toMatchObject({
      connectionCount: 1,
      item: { access: 'full', data: { id: 'd1', name: 'sim-1' } },
    });
    expect(hidden).toMatchObject({ connectionCount: 0, item: { access: 'restricted' } });
    expect(JSON.stringify(hidden)).not.toContain('sim-');
  });
});

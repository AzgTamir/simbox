import { ObjectKind, RackFace, Role } from '@simbox/contracts';
import { type RackOccupant } from '../core/rack-contents.loader';
import { type Rack, type RackElevation, type RackSlotOwnership } from '../database/entities';
import { ObjectKindRegistry } from '../object-kinds/object-kind.registry';
import { device, withRole } from '../testing/fixtures';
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

const spaces: RackSlotOwnership[] = [
  { id: 'o1', rackId: 'k1', startU: 32, height: 8, projectId: 'p1', note: 'Atlas' },
  { id: 'o2', rackId: 'k1', startU: 26, height: 6, projectId: 'p3', note: null },
];

describe('RackViewComposer', () => {
  const contents = { load: jest.fn(async () => new Map([['k1', occupants]])) };
  const spaceRepo = { find: jest.fn(async () => spaces) };
  const composer = new RackViewComposer(contents as never, spaceRepo as never, new ObjectKindRegistry());

  it('builds one view per rack in one load', async () => {
    const [view] = await composer.compose(withRole('p1', Role.Developer), [rack]);
    expect(contents.load).toHaveBeenCalledWith(['k1']);
    expect(view.rack).toEqual({ ...rack, itemCount: 2 });
  });

  it('shows hidden items without their details', async () => {
    const [view] = await composer.compose(withRole('p1', Role.Developer), [rack]);
    const [mine, hidden] = view.items;
    expect(mine).toMatchObject({
      connectionCount: 1,
      canMove: true,
      item: { access: 'full', data: { id: 'd1', name: 'sim-1' } },
    });
    expect(hidden).toMatchObject({ connectionCount: 0, canMove: false, item: { access: 'restricted' } });
    expect(JSON.stringify(hidden)).not.toContain('sim-');
  });

  it('never sends the owning project of rack space', async () => {
    const [view] = await composer.compose(withRole('p1', Role.Developer), [rack]);
    expect(view.space).toEqual([
      { id: 'o1', startU: 32, height: 8, mine: true, canUse: true },
      { id: 'o2', startU: 26, height: 6, mine: false, canUse: false },
    ]);
    expect(JSON.stringify(view.space)).not.toContain('p3');
    expect(view.canUseUnowned).toBe(false);
  });

  it('only lets you move what you may change', async () => {
    const [view] = await composer.compose(withRole('p1', Role.Viewer), [rack]);
    expect(view.items[0].canMove).toBe(false);
  });
});

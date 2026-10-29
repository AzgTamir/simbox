import { type Item, type ItemsApi, ObjectKind } from '@simbox/contracts';
import { type ApiException } from '../common/api-exception';
import { ItemLoader } from './item-loader.service';

/** A SIMS that hides everything through getByIds, so only the public call can return full infrastructure. */
const simsHidingEverything = () => {
  const restricted = (kind: ObjectKind, id: string) => ({
    access: 'restricted' as const,
    data: { id, kind, owner: null, centers: [], tags: [] },
  });
  const api: jest.Mocked<ItemsApi> = {
    getByIds: jest.fn(async (kind, ids) => ids.map((id) => restricted(kind, id))),
    getPublicByIds: jest.fn(async (kind, ids) =>
      ids.map((id) => ({ id, kind, name: `public-${id}` }) as unknown as Item),
    ),
  };
  return api;
};

describe('ItemLoader', () => {
  it('reads DC switches, serial switches and PDUs in full, through the unfiltered SIMS call', async () => {
    const sims = simsHidingEverything();
    const loader = new ItemLoader(sims);
    for (const kind of [ObjectKind.DcSwitch, ObjectKind.SerialSwitch, ObjectKind.Pdu]) {
      const view = await loader.viewable(kind, 'x1');
      expect(view).toEqual({ access: 'full', data: { id: 'x1', kind, name: 'public-x1' } });
    }
    expect(sims.getByIds).not.toHaveBeenCalled();
  });

  it('keeps the normal, permission-checked read for devices and office switches', async () => {
    const sims = simsHidingEverything();
    const loader = new ItemLoader(sims);
    const found = await loader.many([
      { kind: ObjectKind.Device, id: 'd1' },
      { kind: ObjectKind.OfficeSwitch, id: 'o1' },
      { kind: ObjectKind.Pdu, id: 'p1' },
    ]);
    expect(found.get('d1')?.access).toBe('restricted');
    expect(found.get('o1')?.access).toBe('restricted');
    expect(found.get('p1')?.access).toBe('full');
    expect(sims.getPublicByIds).toHaveBeenCalledWith(ObjectKind.Pdu, ['p1']);
  });

  it('answers 404 when SIMS has no such public item', async () => {
    const sims = simsHidingEverything();
    sims.getPublicByIds.mockResolvedValueOnce([]);
    const error = await new ItemLoader(sims).viewable(ObjectKind.DcSwitch, 'gone').catch((e: ApiException) => e);
    expect((error as ApiException).getStatus()).toBe(404);
  });
});

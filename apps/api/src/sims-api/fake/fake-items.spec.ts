import { ObjectKind } from '@simbox/contracts';
import { ids } from '../../demo/demo-ids';
import { FakeItemsApi } from './apis/fake-items.api';
import { FakeSimsStore } from './fake-sims-store';
import { runAs } from './fake-token';

describe('fake SIMS visibility', () => {
  const store = new FakeSimsStore();
  const items = new FakeItemsApi(store);
  beforeEach(() => store.reset());

  it('shows a hidden device in the restricted shape only', async () => {
    const [view] = await runAs('noa.s', () => items.getByIds(ObjectKind.Device, [ids.device.srvCobalt01]));
    expect(view).toEqual({
      access: 'restricted',
      data: {
        id: ids.device.srvCobalt01,
        kind: ObjectKind.Device,
        owner: 'yael.m',
        centers: [{ id: ids.center.qaCenter, name: 'QA Center' }],
        tags: [],
      },
    });
  });

  it('shows tags on the allowed list, and only those', async () => {
    store.data.allowedRestrictedTagIds = [ids.tag.critical];
    const [view] = await runAs('noa.s', () => items.getByIds(ObjectKind.Device, [ids.device.srvCobalt01]));
    expect(view.data).toMatchObject({ tags: [{ id: ids.tag.critical, name: 'critical' }] });
  });

  it('keeps the order asked for and skips unknown ids', async () => {
    const asked = [ids.device.simAtlas03, 'no-such-id', ids.device.simAtlas01];
    const views = await runAs('noa.s', () => items.getByIds(ObjectKind.Device, asked));
    expect(views.map((v) => [v.access, v.data.id])).toEqual([
      ['full', ids.device.simAtlas03],
      ['full', ids.device.simAtlas01],
    ]);
  });

  it('shows every project to a user who sees everything', async () => {
    const views = await runAs('itzik.b', () =>
      items.getByIds(ObjectKind.Device, [ids.device.srvCobalt01, ids.device.devBox22]),
    );
    expect(views.every((v) => v.access === 'full')).toBe(true);
  });

  it('never hides switches, PDUs or devices with no project', async () => {
    const devices = await runAs('dana.r', () =>
      items.getByIds(ObjectKind.Device, [ids.device.storage01, ids.device.ws14]),
    );
    const pdus = await runAs('dana.r', () => items.getByIds(ObjectKind.Pdu, [ids.pdu.pduR01a]));
    expect([...devices, ...pdus].every((v) => v.access === 'full')).toBe(true);
  });

  it('hands out copies, not the stored objects', async () => {
    const [view] = await runAs('noa.s', () => items.getByIds(ObjectKind.Device, [ids.device.simAtlas03]));
    if (view.access === 'full') view.data.name = 'changed';
    expect(store.get(ObjectKind.Device, ids.device.simAtlas03).name).toBe('sim-atlas-03');
  });
});

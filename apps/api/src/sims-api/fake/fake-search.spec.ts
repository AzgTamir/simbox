import { ObjectKind, type SimsSearchQuery } from '@simbox/contracts';
import { ids } from '../../demo/demo-ids';
import { FakeSearchApi } from './apis/fake-search.api';
import { FakeSimsStore } from './fake-sims-store';
import { runAs } from './fake-token';

describe('fake SIMS search', () => {
  const store = new FakeSimsStore();
  const search = new FakeSearchApi(store);
  const names = async (userName: string, q: Partial<SimsSearchQuery>) =>
    (await runAs(userName, () => search.search({ page: 1, pageSize: 100, ...q }))).items.map((i) => i.name);

  it('never returns items the caller can only see as restricted', async () => {
    expect(await names('noa.s', { q: 'cobalt' })).toEqual([]);
    expect(await names('itzik.b', { q: 'cobalt' })).toEqual(['sim-cobalt-02', 'srv-cobalt-01']);
  });

  it.each([
    ['an IP', '10.20.0.11', 'dc-sw-r01'],
    ['a MAC', '48:a9:8a:11:7f:01', 'mk-7f-01'],
    ['a MAC annotation', 'F8:4D:89:22:01:AA', 'laptop-sim-01'],
    ['a tag', 'burn-in', 'sim-atlas-03'],
    ['a network', 'OFFICE-LAN', 'sim-atlas-11'],
    ['a Mandalab ID', '9011', 'sim-atlas-05'],
    ['a description', 'ready to lend', 'sim-spare-07'],
  ])('finds by %s', async (_what, q, expected) => {
    expect(await names('noa.s', { q })).toContain(expected);
  });

  it("projectId 'none' finds devices with no project", async () => {
    expect(await names('noa.s', { projectId: 'none', kind: ObjectKind.Device })).toEqual([
      'lab-pc-11',
      'sim-spare-07',
      'storage-01',
      'ws-14',
    ]);
  });

  it('filters by projects, center, tag, network and model', async () => {
    expect(await names('noa.s', { projectIds: [ids.project.borealis] })).toEqual([
      'sim-bor-07',
      'srv-bor-01',
      'srv-bor-02',
    ]);
    expect(await names('noa.s', { centerId: ids.center.networks })).toEqual([
      'mk-3f-01',
      'mk-7f-01',
      'mk-spare-01',
      'ws-14',
    ]);
    expect(await names('noa.s', { tagId: ids.tag.critical })).toEqual(['dc-sw-r01', 'srv-bor-02']);
    expect(await names('noa.s', { networkId: ids.network.qaIsolated })).toEqual([]);
    expect(await names('noa.s', { hardwareModelId: ids.model.dellR650 })).toEqual(['sim-atlas-03', 'srv-bor-01']);
  });

  it('pages from 1 and counts every hit', async () => {
    const page = await runAs('noa.s', () => search.search({ kind: ObjectKind.Pdu, page: 2, pageSize: 2 }));
    expect(page.total).toBe(3);
    expect(page.items.map((i) => i.name)).toEqual(['pdu-r02-a']);
  });
});

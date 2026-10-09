import { ObjectKind } from '@simbox/contracts';
import { type ApiException } from '../../common/api-exception';
import { ids } from '../../demo/demo-ids';
import { FakeDevicesApi } from './apis/fake-devices.api';
import { FakeSimsStore } from './fake-sims-store';
import { runAs } from './fake-token';

const refusal = async (p: Promise<unknown>) =>
  p.then(
    () => Promise.reject(new Error('expected a refusal')),
    (e: ApiException) => e,
  );

describe('fake SIMS devices', () => {
  const store = new FakeSimsStore();
  const devices = new FakeDevicesApi(store);
  const { device: d, project: p } = ids;
  beforeEach(() => store.reset());

  it('refuses to move a private device to another project unless you created it', async () => {
    const e = await refusal(runAs('noa.s', () => devices.update(d.simAtlas01, { projectId: p.borealis })));
    expect([e.getStatus(), e.code, e.message]).toEqual([
      403,
      'PRIVATE_DEVICE',
      'Only the owner can release a private device from its project.',
    ]);
    expect(store.get(ObjectKind.Device, d.simAtlas01).projectId).toBe(p.atlas);
  });

  it('lets the creator release their private device', async () => {
    const out = await runAs('omer.l', () => devices.update(d.simAtlas01, { projectId: null }));
    expect([out.projectId, out.claimedTime]).toEqual([null, null]);
  });

  it('allows other edits on a private device', async () => {
    const out = await runAs('noa.s', () => devices.update(d.simAtlas01, { description: 'Re-imaged' }));
    expect(out.description).toBe('Re-imaged');
  });

  it('refuses edits from someone who can only view the project', async () => {
    const e = await refusal(runAs('dana.r', () => devices.update(d.laptopSim01, { name: 'x' })));
    expect([e.getStatus(), e.message]).toEqual([403, 'You can view this device but not change it.']);
  });

  it('creates ports eth0… and records the caller as creator', async () => {
    const input = {
      name: 'sim-new-01',
      description: '',
      projectId: p.atlas,
      centerIds: [],
      tagIds: [],
      hardwareModelId: null,
    };
    const out = await runAs('noa.s', () => devices.create({ ...input, portCount: 3 }));
    expect(out.creator).toBe('noa.s');
    expect(out.ports.map((x) => [x.portNumber, x.name, x.switchPort])).toEqual([
      [1, 'eth0', null],
      [2, 'eth1', null],
      [3, 'eth2', null],
    ]);
    expect(store.find(ObjectKind.Device, out.id)).toBeDefined();
  });

  it('refuses a new device in a project you only view', async () => {
    const input = {
      name: 'x',
      description: '',
      projectId: p.atlas,
      centerIds: [],
      tagIds: [],
      hardwareModelId: null,
      portCount: 1,
    };
    const e = await refusal(runAs('dana.r', () => devices.create(input)));
    expect(e.getStatus()).toBe(403);
  });

  it('bulk edit: one refusal does not stop the rest, and tags are added', async () => {
    const out = await runAs('noa.s', () =>
      devices.bulkUpdate([d.simAtlas01, d.simAtlas02, 'gone'], { projectId: p.borealis, addTagIds: [ids.tag.loaner] }),
    );
    expect(out.updated).toEqual([d.simAtlas02]);
    expect(out.failed).toEqual([
      { id: d.simAtlas01, message: 'Only the owner can release a private device from its project.' },
      { id: 'gone', message: 'That item no longer exists.' },
    ]);
    expect(store.get(ObjectKind.Device, d.simAtlas02)).toMatchObject({
      projectId: p.borealis,
      tagIds: [ids.tag.loaner],
    });
  });

  it('lists visible devices that are not on an office switch', async () => {
    const names = (await runAs('noa.s', () => devices.listNotOnOfficeSwitch())).map((x) => x.name);
    expect(names).toContain('sim-atlas-05');
    expect(names).not.toContain('laptop-sim-01');
    expect(names).not.toContain('qa-rig-03');
  });
});

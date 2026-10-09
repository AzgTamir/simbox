import { AccessObjectType, Role } from '@simbox/contracts';
import { type ApiException } from '../../common/api-exception';
import { ids } from '../../demo/demo-ids';
import { FakeIdentityApi } from './apis/fake-identity.api';
import { FakeProjectAccessApi } from './apis/fake-project-access.api';
import { FakeTagsApi } from './apis/fake-tags.api';
import { FakeSimsStore } from './fake-sims-store';
import { runAs } from './fake-token';

const refusal = async (p: Promise<unknown>) =>
  p.then(
    () => Promise.reject(new Error('expected a refusal')),
    (e: ApiException) => e,
  );

describe('fake SIMS project access and tags', () => {
  const store = new FakeSimsStore();
  const access = new FakeProjectAccessApi(store);
  const identity = new FakeIdentityApi(store);
  const tags = new FakeTagsApi(store);
  const { borealis, atlas } = ids.project;
  beforeEach(() => store.reset());

  it('lists rows for an Admin of the project only', async () => {
    expect(await runAs('noa.s', () => access.list(borealis))).toHaveLength(3);
    const e = await refusal(runAs('noa.s', () => access.list(atlas)));
    expect([e.getStatus(), e.message]).toEqual([403, "You can't manage access to this project."]);
  });

  it('refuses removing your own row', async () => {
    const e = await refusal(runAs('noa.s', () => access.remove(borealis, ids.access.a5)));
    expect([e.getStatus(), e.message]).toEqual([403, "You can't remove your own access."]);
  });

  it('a new row changes what that user may do', async () => {
    const row = { objectName: 'dana.r', objectType: AccessObjectType.User, role: Role.Developer };
    await runAs('noa.s', () => access.add(borealis, row));
    const dana = await runAs('dana.r', () => identity.me());
    expect(dana.projectRoles).toContainEqual({ projectId: borealis, role: Role.Developer });
    const again = await refusal(runAs('noa.s', () => access.add(borealis, row)));
    expect(again.getStatus()).toBe(409);
  });

  it('tag create returns the existing tag for a taken name, any case', async () => {
    expect(await runAs('noa.s', () => tags.create('  GPU '))).toEqual({ id: ids.tag.gpu, name: 'gpu' });
    const made = await runAs('noa.s', () => tags.create('rack-2'));
    expect(store.data.tags).toContainEqual(made);
  });
});

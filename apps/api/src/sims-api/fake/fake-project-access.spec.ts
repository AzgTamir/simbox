import { type ApiException } from '../../common/api-exception';
import { ids } from '../../demo/demo-ids';
import { FakeProjectAccessApi } from './apis/fake-project-access.api';
import { FakeSimsStore } from './fake-sims-store';
import { runAs } from './fake-token';

const refusal = async (p: Promise<unknown>) =>
  p.then(
    () => Promise.reject(new Error('expected a refusal')),
    (e: ApiException) => e,
  );

describe('fake SIMS project access', () => {
  const store = new FakeSimsStore();
  const access = new FakeProjectAccessApi(store);
  const { borealis, atlas } = ids.project;
  beforeEach(() => store.reset());

  it('lists rows for an Admin of the project only', async () => {
    expect(await runAs('noa.s', () => access.list(borealis))).toHaveLength(3);
    const e = await refusal(runAs('noa.s', () => access.list(atlas)));
    expect([e.getStatus(), e.message]).toEqual([403, "You can't see who has access to this project."]);
  });
});

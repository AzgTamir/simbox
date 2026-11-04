import { Role } from '@simbox/contracts';
import { type ApiException } from '../../common/api-exception';
import { ids } from '../../demo/demo-ids';
import { FakeAuthApi } from './apis/fake-auth.api';
import { FakeIdentityApi } from './apis/fake-identity.api';
import { FakeSimsStore } from './fake-sims-store';
import { runAs } from './fake-token';

const refusal = async (p: Promise<unknown>) =>
  p.then(
    () => Promise.reject(new Error('expected a refusal')),
    (e: ApiException) => e,
  );

describe('fake SIMS sign-in', () => {
  const store = new FakeSimsStore();
  const auth = new FakeAuthApi(store);
  const identity = new FakeIdentityApi(store);

  it('signs a known user in with any non-empty password', async () => {
    await expect(auth.login('noa.s', 'anything')).resolves.toEqual({ token: 'fake-token.noa.s', expiresAt: null });
  });

  it.each([
    ['noa.s', ''],
    ['nobody', 'secret'],
  ])('refuses %p with password %p', async (userName, password) => {
    const e = await refusal(auth.login(userName, password));
    expect([e.getStatus(), e.code, e.message]).toEqual([401, 'BAD_CREDENTIALS', 'Wrong username or password.']);
  });

  it('me() takes project roles from the project members', async () => {
    const me = await runAs('noa.s', () => identity.me());
    expect(me.isSysAdmin).toBe(false);
    expect(me.projectRoles).toHaveLength(2);
    expect(me.projectRoles).toEqual(
      expect.arrayContaining([
        { projectId: ids.project.atlas, role: Role.Developer },
        { projectId: ids.project.borealis, role: Role.Admin },
      ]),
    );
  });

  it('me() without a valid token says the session ended', async () => {
    const e = await refusal(identity.me());
    expect([e.getStatus(), e.code, e.message]).toEqual([401, 'UNAUTHORIZED', 'Your session ended. Sign in again.']);
  });
});

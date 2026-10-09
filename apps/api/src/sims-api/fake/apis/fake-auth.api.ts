import { Injectable } from '@nestjs/common';
import { type AuthApi, type Session } from '@simbox/contracts';
import { FakeErrors } from '../fake-errors';
import { FakeSimsStore } from '../fake-sims-store';
import { fakeTokenFor } from '../fake-token';

/** Any non-empty password works for a known user. The token is `fake-token.<userName>`. */
@Injectable()
export class FakeAuthApi implements AuthApi {
  constructor(private readonly store: FakeSimsStore) {}

  async login(userName: string, password: string): Promise<Session> {
    const user = this.store.findUser(userName?.trim() ?? '');
    if (!user || !password) throw FakeErrors.badCredentials();
    return { token: fakeTokenFor(user.userName), expiresAt: null };
  }

  async logout(): Promise<void> {
    // Fake tokens never expire, so there is nothing to end.
  }
}

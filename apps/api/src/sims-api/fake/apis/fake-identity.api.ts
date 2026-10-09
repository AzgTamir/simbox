import { Injectable } from '@nestjs/common';
import { type IdentityApi, type SimsUser } from '@simbox/contracts';
import { FakeSimsStore } from '../fake-sims-store';

@Injectable()
export class FakeIdentityApi implements IdentityApi {
  constructor(private readonly store: FakeSimsStore) {}

  async me(): Promise<SimsUser> {
    return this.store.currentUser();
  }
}

import { Injectable } from '@nestjs/common';
import { type Site, type SitesApi } from '@simbox/contracts';
import { FakeSimsStore } from '../fake-sims-store';
import { copy } from '../fake-util';

@Injectable()
export class FakeSitesApi implements SitesApi {
  constructor(private readonly store: FakeSimsStore) {}

  async list(): Promise<Site[]> {
    this.store.currentUser();
    return copy(this.store.data.sites);
  }
}

import { Injectable } from '@nestjs/common';
import { type Site, type SitesApi } from '@simbox/contracts';
import { FakeErrors } from '../fake-errors';
import { assertCanCreate, requireName } from '../fake-guards';
import { FakeSimsStore } from '../fake-sims-store';
import { copy, newId, sameName } from '../fake-util';

@Injectable()
export class FakeSitesApi implements SitesApi {
  constructor(private readonly store: FakeSimsStore) {}

  async list(): Promise<Site[]> {
    this.store.currentUser();
    return copy(this.store.data.sites);
  }

  async create(name: string): Promise<Site> {
    assertCanCreate(this.store.currentUser(), 'site');
    const clean = requireName(name);
    if (this.store.data.sites.some((s) => sameName(s.name, clean)))
      throw FakeErrors.conflict('NAME_TAKEN', 'A site with that name already exists.');
    const site: Site = { id: newId(), name: clean };
    this.store.data.sites.push(site);
    return copy(site);
  }
}

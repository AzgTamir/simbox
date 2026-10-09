import { Injectable } from '@nestjs/common';
import { type Center, type Network, type Project, type ReferenceApi, type Tag } from '@simbox/contracts';
import { type FakeSimsData } from '../fake-sims-data';
import { FakeSimsStore } from '../fake-sims-store';
import { copy } from '../fake-util';

@Injectable()
export class FakeReferenceApi implements ReferenceApi {
  constructor(private readonly store: FakeSimsStore) {}

  async projects(): Promise<Project[]> {
    return this.list('projects');
  }

  async centers(): Promise<Center[]> {
    return this.list('centers');
  }

  async networks(): Promise<Network[]> {
    return this.list('networks');
  }

  async tags(): Promise<Tag[]> {
    return this.list('tags');
  }

  private list(key: 'projects' | 'centers' | 'networks' | 'tags'): FakeSimsData[typeof key] {
    this.store.currentUser();
    return copy(this.store.data[key]);
  }
}

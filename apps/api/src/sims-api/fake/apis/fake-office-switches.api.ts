import { Injectable } from '@nestjs/common';
import { type OfficeSwitchItem, type OfficeSwitchesApi } from '@simbox/contracts';
import { FakeSimsStore } from '../fake-sims-store';
import { copy } from '../fake-util';

/** Office switches have no room. They are never hidden (they belong to no project). */
@Injectable()
export class FakeOfficeSwitchesApi implements OfficeSwitchesApi {
  constructor(private readonly store: FakeSimsStore) {}

  async list(): Promise<OfficeSwitchItem[]> {
    this.store.currentUser();
    return copy(this.store.data.officeSwitches);
  }
}

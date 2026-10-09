import { Injectable } from '@nestjs/common';
import { type HardwareModelUsageApi } from '@simbox/contracts';
import { FakeSimsStore } from '../fake-sims-store';

@Injectable()
export class FakeHardwareModelUsageApi implements HardwareModelUsageApi {
  constructor(private readonly store: FakeSimsStore) {}

  /** Counts every item, hidden ones too, so a model in use is never deleted. Every asked id is in the answer. */
  async countByModel(modelIds: string[]): Promise<Record<string, number>> {
    this.store.currentUser();
    const counts: Record<string, number> = Object.fromEntries(modelIds.map((id) => [id, 0]));
    for (const item of this.store.allItems()) {
      if (item.hardwareModelId && item.hardwareModelId in counts) counts[item.hardwareModelId] += 1;
    }
    return counts;
  }
}

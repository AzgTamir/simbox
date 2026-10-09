import { Injectable } from '@nestjs/common';
import { type HardwareModelUsageApi } from '@simbox/contracts';
import { SIMS_API_CALL } from '../sims-api-call';

/** HardwareModelUsageApi against your API (SIMS). */
@Injectable()
export class SimsHardwareModelUsageClient implements HardwareModelUsageApi {
  /**
   * Sends: modelIds: string[]. JWT: forward RequestContext.token().
   * Expects: Record<modelId, count> — how many devices, switches and PDUs have that hardwareModelId
   *   (your migration's column). Every id may be present; missing ids count as 0.
   */
  async countByModel(modelIds: string[]): Promise<Record<string, number>> {
    return SIMS_API_CALL(); // SIMS count items per hardware model
  }
}

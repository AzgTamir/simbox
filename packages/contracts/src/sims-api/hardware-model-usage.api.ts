export interface HardwareModelUsageApi {
  /** How many SIMS items point at each hardware model. */
  countByModel(modelIds: string[]): Promise<Record<string, number>>;
}

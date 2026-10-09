/** How many SIMS items point at each hardware model (hardwareModelId). Used for "In use" and to block deletes. */
export interface HardwareModelUsageApi {
  countByModel(modelIds: string[]): Promise<Record<string, number>>;
}

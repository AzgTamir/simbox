/**
 * Injection tokens for the SIMS interfaces in @simbox/contracts. Services depend on the interface through these,
 * never on a client class, so the placeholder clients, the fake and test doubles are interchangeable.
 */
export const SIMS = {
  Auth: Symbol('SIMS.AuthApi'),
  Identity: Symbol('SIMS.IdentityApi'),
  Items: Symbol('SIMS.ItemsApi'),
  Search: Symbol('SIMS.SearchApi'),
  Devices: Symbol('SIMS.DevicesApi'),
  OfficeSwitches: Symbol('SIMS.OfficeSwitchesApi'),
  Sites: Symbol('SIMS.SitesApi'),
  Reference: Symbol('SIMS.ReferenceApi'),
  ProjectAccess: Symbol('SIMS.ProjectAccessApi'),
  HardwareModelUsage: Symbol('SIMS.HardwareModelUsageApi'),
} as const;

export type SimsToken = (typeof SIMS)[keyof typeof SIMS];

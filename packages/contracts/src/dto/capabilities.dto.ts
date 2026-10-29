/** Which pages the signed-in user sees, worked out from SIMS `me`. SimBox is read-only, so there is nothing to create. */
export interface CapabilitiesDto {
  /** Projects whose Permissions page you may read (Admin on that project). */
  accessProjectIds: string[];
  /** The Admin page: rooms, racks and who owns rack space (SysAdmin). */
  labSetup: boolean;
}

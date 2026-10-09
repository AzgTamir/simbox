import { type Role } from '../enums';

export interface ProjectRole {
  projectId: string;
  role: Role;
}

/** SIMS `me`: who the JWT belongs to. Roles stay on the server; the web never gets them. */
export interface SimsUser {
  userName: string;
  displayName: string;
  isSysAdmin: boolean;
  projectRoles: ProjectRole[];
}

export interface IdentityApi {
  me(): Promise<SimsUser>;
}

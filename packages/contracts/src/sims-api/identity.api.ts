import { type Role } from '../enums';

export interface ProjectRole {
  projectId: string;
  role: Role;
}

/** Who the JWT belongs to. Roles stay on the server. */
export interface SimsUser {
  userName: string;
  displayName: string;
  isSysAdmin: boolean;
  projectRoles: ProjectRole[];
}

export interface IdentityApi {
  me(): Promise<SimsUser>;
}

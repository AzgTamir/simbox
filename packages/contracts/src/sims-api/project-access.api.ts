import { type AccessObjectType, type Role } from '../enums';

/** One SIMS Permission row. */
export interface ProjectAccessEntry {
  id: string;
  objectName: string;
  objectType: AccessObjectType;
  role: Role;
}

/** Read-only: permissions are managed in SIMS (Admin on that project may read them). */
export interface ProjectAccessApi {
  list(projectId: string): Promise<ProjectAccessEntry[]>;
}

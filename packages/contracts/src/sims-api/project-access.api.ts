import { type AccessObjectType, type Role } from '../enums';

/** One SIMS Permission row. */
export interface ProjectAccessEntry {
  id: string;
  objectName: string;
  objectType: AccessObjectType;
  role: Role;
}

export interface NewProjectAccessEntry {
  objectName: string;
  objectType: AccessObjectType;
  role: Role;
}

/** SIMS stores and checks every change (Admin on that project). SimBox stores nothing. */
export interface ProjectAccessApi {
  list(projectId: string): Promise<ProjectAccessEntry[]>;
  add(projectId: string, entry: NewProjectAccessEntry): Promise<ProjectAccessEntry>;
  remove(projectId: string, entryId: string): Promise<void>;
}

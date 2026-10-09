import { type Center, type Network, type Project, type Tag } from '../refs';

/** Lookup lists. Projects come back with a display name. */
export interface ReferenceApi {
  projects(): Promise<Project[]>;
  centers(): Promise<Center[]>;
  networks(): Promise<Network[]>;
  tags(): Promise<Tag[]>;
}

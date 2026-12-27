import { type Center, type Network, type Project, type Tag } from '../refs';

export interface ReferenceApi {
  projects(): Promise<Project[]>;
  centers(): Promise<Center[]>;
  networks(): Promise<Network[]>;
  tags(): Promise<Tag[]>;
}

import { type Site } from '../refs';

export interface SitesApi {
  list(): Promise<Site[]>;
  create(name: string): Promise<Site>;
}

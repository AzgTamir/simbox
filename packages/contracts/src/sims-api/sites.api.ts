import { type Site } from '../refs';

export interface SitesApi {
  list(): Promise<Site[]>;
}

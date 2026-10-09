import { type Center, type Network, type Project, type Site, type Tag } from '../refs';

/** Every lookup list the web needs, in one call. */
export interface ReferenceDto {
  sites: Site[];
  projects: Project[];
  centers: Center[];
  networks: Network[];
  tags: Tag[];
}

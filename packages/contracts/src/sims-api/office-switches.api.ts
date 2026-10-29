import { type OfficeSwitchItem } from '../items';

export interface OfficeSwitchesApi {
  /** Every office switch the caller may see. Office switches have no room. */
  list(): Promise<OfficeSwitchItem[]>;
}

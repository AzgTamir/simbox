import { type OfficeSwitchItem } from '../items';

export interface OfficeSwitchesApi {
  /** Every office switch the caller may see. */
  list(): Promise<OfficeSwitchItem[]>;
}

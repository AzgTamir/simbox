import { type ItemSummary } from '../items';
import { type Viewable } from '../viewable';

export interface OfficeSwitchPortRow {
  portNumber: number;
  device: Viewable<ItemSummary>;
  /** Null for restricted devices. */
  devicePortName: string | null;
}

/** One card on the Office switches page (GET /office-switches): the switch and what is plugged into it. */
export interface OfficeSwitchCardDto {
  switch: ItemSummary & { ip: string; portCount: number };
  connected: OfficeSwitchPortRow[];
}

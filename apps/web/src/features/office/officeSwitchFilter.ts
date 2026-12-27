import { type OfficeSwitchCardDto, type OfficeSwitchPortRow } from '@simbox/contracts';
import { includesText, normalizeQuery } from '../../ui/textMatch';

export interface OfficeSwitchMatch {
  card: OfficeSwitchCardDto;
  rows: OfficeSwitchPortRow[];
}

/** A plugged-in device matches by its name or its port's name. A hidden device's name is not ours to match. */
const rowMatches = (row: OfficeSwitchPortRow, q: string): boolean =>
  (row.device.access === 'full' && includesText(row.device.data.name, q)) || includesText(row.devicePortName, q);

/**
 * A switch whose name or IP matches keeps all its rows; otherwise it keeps only the rows that match, and is dropped
 * if none do. An empty search keeps everything.
 */
export function filterOfficeSwitches(cards: OfficeSwitchCardDto[], query: string): OfficeSwitchMatch[] {
  const q = normalizeQuery(query);
  return cards.flatMap((card) => {
    if (!q || includesText(card.switch.name, q) || includesText(card.switch.ip, q)) {
      return [{ card, rows: card.connected }];
    }
    const rows = card.connected.filter((row) => rowMatches(row, q));
    return rows.length ? [{ card, rows }] : [];
  });
}

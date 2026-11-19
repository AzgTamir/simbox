import { type OfficeSwitchCardDto, type OfficeSwitchPortRow } from '@simbox/contracts';

/** A card the search keeps, and the rows of it to show. */
export interface OfficeSwitchMatch {
  card: OfficeSwitchCardDto;
  rows: OfficeSwitchPortRow[];
}

const has = (value: string | null | undefined, q: string) => !!value && value.toLowerCase().includes(q);

/** A plugged-in device matches by its name or the name of its port. Hidden devices match nothing: their names are theirs. */
function rowMatches(row: OfficeSwitchPortRow, q: string): boolean {
  return (row.device.access === 'full' && has(row.device.data.name, q)) || has(row.devicePortName, q);
}

/**
 * What the search box keeps. A switch whose name or IP matches is kept with all its rows; otherwise it is kept with
 * only the rows whose device matches, and dropped if none do. An empty search keeps everything.
 */
export function filterOfficeSwitches(cards: OfficeSwitchCardDto[], query: string): OfficeSwitchMatch[] {
  const q = query.trim().toLowerCase();
  return cards.flatMap((card) => {
    if (!q || has(card.switch.name, q) || has(card.switch.ip, q)) return [{ card, rows: card.connected }];
    const rows = card.connected.filter((row) => rowMatches(row, q));
    return rows.length ? [{ card, rows }] : [];
  });
}

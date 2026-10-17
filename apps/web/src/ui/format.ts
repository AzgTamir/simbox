import { type HardwareModelDto, type Ref, type RestrictedItem } from '@simbox/contracts';

export const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`;

export const modelLabel = (m: Pick<HardwareModelDto, 'manufacturer' | 'model'> | null | undefined): string =>
  m ? `${m.manufacturer} ${m.model}` : 'No model';

export const nameOf = (list: Ref[], id: string | null | undefined): string =>
  (id ? list.find((x) => x.id === id)?.name : undefined) ?? '—';

export const namesOf = (list: Ref[], ids: string[] | null | undefined): string =>
  ids && ids.length ? ids.map((id) => nameOf(list, id)).join(', ') : '—';

/** What a hidden item still shows: owner, centers and allowed tags. Never a name. */
export const restrictedText = (r: RestrictedItem): string =>
  [r.owner, r.centers.map((c) => c.name).join(', '), r.tags.map((t) => t.name).join(', ')].filter(Boolean).join(' · ');

/** Two-letter avatar text from a display name or user name. */
export const initials = (name: string): string =>
  name
    .split(/[.\s_-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0])
    .join('')
    .toUpperCase();

export const byName = <T extends { name: string }>(a: T, b: T) => a.name.localeCompare(b.name);

/** Hours and minutes in the user's own clock format, e.g. "14:05". */
export const formatClockTime = (timeMs: number): string =>
  new Date(timeMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

import { type HardwareModelDto, type Ref, type RestrictedItem } from '@simbox/contracts';

export const EMPTY = '—';

export const plural = (n: number, word: string): string => `${n} ${word}${n === 1 ? '' : 's'}`;

export const modelLabel = (m: Pick<HardwareModelDto, 'manufacturer' | 'model'> | null | undefined): string =>
  m ? `${m.manufacturer} ${m.model}` : 'No model';

export const nameOf = (list: Ref[], id: string | null | undefined): string =>
  (id ? list.find((x) => x.id === id)?.name : undefined) ?? EMPTY;

export const namesOf = (list: Ref[], ids: string[] | null | undefined): string =>
  ids?.length ? ids.map((id) => nameOf(list, id)).join(', ') : EMPTY;

/** What a hidden item still shows: owner, centers and allowed tags. Never a name. */
export const restrictedText = (r: RestrictedItem): string =>
  [r.owner, r.centers.map((c) => c.name).join(', '), r.tags.map((t) => t.name).join(', ')].filter(Boolean).join(' · ');

export const initials = (name: string): string =>
  name
    .split(/[.\s_-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

/** "14:05", in the user's own clock format. */
export const formatClockTime = (timeMs: number): string =>
  new Date(timeMs).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

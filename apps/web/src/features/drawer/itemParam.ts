import { ObjectKind } from '@simbox/contracts';

/** The open item lives in the page's address (`?item=device:<id>`), so a link opens the page with it showing. */
export const ITEM_PARAM = 'item';

const KINDS = new Set<string>(Object.values(ObjectKind));

export const formatItemParam = (kind: ObjectKind | string, id: string): string => `${kind}:${id}`;

/** Null unless it is `knownKind:nonEmptyId`. The id may itself contain colons. */
export function parseItemParam(raw: string | null): { kind: ObjectKind; id: string } | null {
  if (!raw) return null;
  const colon = raw.indexOf(':');
  if (colon < 1) return null;
  const kind = raw.slice(0, colon);
  const id = raw.slice(colon + 1);
  return KINDS.has(kind) && id ? { kind: kind as ObjectKind, id } : null;
}

/** A page that rewrites its own address parameters (site, room, filters) keeps the open item. */
export function keepOpenItem(
  next: URLSearchParams | Record<string, string>,
  previous: URLSearchParams,
): URLSearchParams {
  const params = new URLSearchParams(next);
  const open = previous.get(ITEM_PARAM);
  if (open) params.set(ITEM_PARAM, open);
  return params;
}

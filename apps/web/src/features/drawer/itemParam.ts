import { ObjectKind } from '@simbox/contracts';

/** The open item lives in the page's address (`?item=device:<id>`), so a link opens the page with the item showing. */
export const ITEM_PARAM = 'item';

const KINDS = new Set<string>(Object.values(ObjectKind));

export const formatItemParam = (kind: ObjectKind | string, id: string): string => `${kind}:${id}`;

export function parseItemParam(raw: string | null): { kind: ObjectKind; id: string } | null {
  const at = raw?.indexOf(':') ?? -1;
  if (!raw || at < 1) return null;
  const kind = raw.slice(0, at);
  const id = raw.slice(at + 1);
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

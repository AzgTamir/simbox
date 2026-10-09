import { SEARCH_FILTER_KEYS, type SearchFilters } from '@simbox/contracts';

/** Filters ↔ the page URL, so a search can be shared. Empty filters are left out. */
export function filtersFromParams(params: URLSearchParams): SearchFilters {
  const f: Record<string, string> = {};
  SEARCH_FILTER_KEYS.forEach((k) => {
    const v = params.get(k)?.trim();
    if (v) f[k] = v;
  });
  return f as SearchFilters;
}

export function paramsFromFilters(f: SearchFilters): URLSearchParams {
  const p = new URLSearchParams();
  SEARCH_FILTER_KEYS.forEach((k) => {
    const v = f[k]?.trim();
    if (v) p.set(k, v);
  });
  return p;
}

/** "/search?q=atlas&site=s1" — the link to this search. */
export function shareLink(f: SearchFilters): string {
  const s = paramsFromFilters(f).toString();
  return s ? `/search?${s}` : '/search';
}

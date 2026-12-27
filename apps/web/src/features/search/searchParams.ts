import { SEARCH_FILTER_KEYS, type SearchFilters } from '@simbox/contracts';

// Filters ↔ the page address, so a search can be shared. Blank filters are left out.

export function filtersFromParams(params: URLSearchParams): SearchFilters {
  const filters: Record<string, string> = {};
  for (const key of SEARCH_FILTER_KEYS) {
    const value = params.get(key)?.trim();
    if (value) filters[key] = value;
  }
  return filters as SearchFilters;
}

export function paramsFromFilters(filters: SearchFilters): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of SEARCH_FILTER_KEYS) {
    const value = filters[key]?.trim();
    if (value) params.set(key, value);
  }
  return params;
}

/** "/search?q=atlas&site=s1" */
export function shareLink(filters: SearchFilters): string {
  const search = paramsFromFilters(filters).toString();
  return search ? `/search?${search}` : '/search';
}

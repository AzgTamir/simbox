import { type SearchFilters } from '@simbox/contracts';
import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { useDebouncedCallback } from '../../ui/useDebouncedCallback';
import { keepOpenItem } from '../drawer/itemParam';
import { filtersFromParams, paramsFromFilters } from './searchParams';

export const SEARCH_TYPING_PAUSE_MS = 250;

/** What the text box shows, the address text it was made against, and the text we last wrote to the address. */
interface Draft {
  text: string;
  seen: string;
  pushed: string | null;
}

/**
 * The address is the only truth: filters are read from it and every change is written to it. The text box keeps a
 * draft so typing is instant; it goes to the address once typing pauses, and is replaced whenever the address changes
 * some other way (the menu, a shared link, Back).
 */
export function useSearchFiltersInUrl() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => filtersFromParams(params), [params]);
  const urlQ = filters.q ?? '';

  // The router may apply our own write a render later; any other address change replaces the draft.
  const [draft, setDraft] = useState<Draft>({ text: urlQ, seen: urlQ, pushed: null });
  let q = draft.text;
  if (urlQ !== draft.seen) {
    const ours = draft.pushed !== null && urlQ === draft.pushed;
    setDraft(ours ? { ...draft, seen: urlQ, pushed: null } : { text: urlQ, seen: urlQ, pushed: null });
    if (!ours) q = urlQ;
  }

  const writeFiltersToUrl = useCallback(
    (next: SearchFilters) => {
      // Writing the text the address already has changes nothing, so nothing would ever clear `pushed`.
      const text = next.q?.trim() ?? '';
      setDraft((d) => ({ ...d, pushed: text === d.seen ? null : text }));
      setParams((previous) => keepOpenItem(paramsFromFilters(next), previous), { replace: true });
    },
    [setParams],
  );

  const writeTextToUrlAfterTypingPause = useDebouncedCallback(
    (text: string) => writeFiltersToUrl({ ...filters, q: text }),
    SEARCH_TYPING_PAUSE_MS,
  );

  const setQ = (text: string) => {
    setDraft((d) => ({ ...d, text }));
    writeTextToUrlAfterTypingPause.run(text);
  };

  const setFilter = (k: keyof SearchFilters, v: string) => {
    writeTextToUrlAfterTypingPause.cancel();
    writeFiltersToUrl({ ...filters, q, [k]: v || undefined });
  };

  return { filters, q, setQ, setFilter };
}

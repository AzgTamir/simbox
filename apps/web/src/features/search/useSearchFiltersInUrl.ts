import { type SearchFilters } from '@simbox/contracts';
import { useCallback, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { keepOpenItem } from '../drawer/itemParam';
import { useDebouncedCallback } from '../../ui/useDebouncedCallback';
import { filtersFromParams, paramsFromFilters } from './searchParams';

export const SEARCH_TYPING_PAUSE_MS = 250;

interface Draft {
  text: string;
  seen: string;
  pushed: string | null;
}

/**
 * The search page's state. The URL is the only truth: `filters` are read from it, and every change is written to it
 * (the search runs from the URL). The text box keeps a draft only so typing is instant; the draft is pushed to the
 * URL once typing pauses, and is replaced by the URL whenever the URL changes some other way (menu, shared link, Back).
 */
export function useSearchFiltersInUrl() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => filtersFromParams(params), [params]);
  const urlQ = filters.q ?? '';

  // The draft is what the box shows. `seen` is the URL text it was made against; `pushed` is what we last wrote to
  // the URL (the router may apply it a render later). A URL change that isn't our own write replaces the draft.
  const [draft, setDraft] = useState<Draft>({ text: urlQ, seen: urlQ, pushed: null });
  let q = draft.text;
  if (urlQ !== draft.seen) {
    const ours = draft.pushed !== null && urlQ === draft.pushed;
    setDraft(ours ? { ...draft, seen: urlQ, pushed: null } : { text: urlQ, seen: urlQ, pushed: null });
    if (!ours) q = urlQ;
  }

  const writeFiltersToUrl = useCallback(
    (next: SearchFilters) => {
      // Pushing the text the URL already has changes nothing, so no URL change will ever clear `pushed`: don't set it.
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

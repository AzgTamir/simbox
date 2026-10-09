import { type SearchFilters } from '@simbox/contracts';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router';
import { toApiError } from '../../api/api-error';
import { useHardwareModels } from '../../api/hardware-models.api';
import { useAllRooms } from '../../api/rooms.api';
import { useSearch } from '../../api/search.api';
import { useLab } from '../../capabilities/LabContext';
import { ErrorPanel } from '../../ui/ErrorPanel';
import { WorkHead } from '../../ui/WorkHead';
import { DeviceDialog } from '../devices/DeviceDialog';
import { SearchFiltersBar } from './SearchFiltersBar';
import { SearchResults } from './SearchResults';
import { filtersFromParams, paramsFromFilters } from './searchParams';
import { useDebounced } from './useDebounced';

const TYPING_MS = 250;

/** Search everything you can see. The filters live in the URL; the text box updates it as you type. */
export function SearchPage() {
  const { caps } = useLab();
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => filtersFromParams(params), [params]);
  const urlQ = filters.q ?? '';
  const [q, setQ] = useState(urlQ);
  /** True while the box holds typing the URL doesn't have yet. */
  const typing = useRef(false);
  const typed = useDebounced(q, TYPING_MS);
  const [creating, setCreating] = useState(false);

  // Typing settled: put it in the URL, which runs the search.
  useEffect(() => {
    if (!typing.current || typed !== q) return;
    typing.current = false;
    if (typed.trim() !== urlQ) setParams(paramsFromFilters({ ...filters, q: typed }), { replace: true });
  }, [typed, q, urlQ, filters, setParams]);

  // The URL changed some other way (the menu, a shared link): show its text.
  useEffect(() => {
    if (!typing.current && urlQ !== q.trim()) setQ(urlQ);
  }, [urlQ, q]);

  const onQ = (v: string) => {
    typing.current = true;
    setQ(v);
  };

  const setFilter = (k: keyof SearchFilters, v: string) =>
    setParams(paramsFromFilters({ ...filters, q, [k]: v || undefined }), { replace: true });

  const rooms = useAllRooms();
  const models = useHardwareModels();
  const results = useSearch(filters);
  const failed = [rooms, models, results].find((x) => x.isError && x.data === undefined);
  if (failed) {
    const retry = () => [rooms, models, results].filter((x) => x.isError).forEach((x) => void x.refetch());
    return <ErrorPanel title="search" error={toApiError(failed.error)} onRetry={retry} />;
  }

  return (
    <>
      <WorkHead eyebrow="Devices, switches and PDUs you can see" title="Search">
        {caps.create.device && (
          <button className="btn primary" type="button" onClick={() => setCreating(true)}>
            + Device
          </button>
        )}
      </WorkHead>
      <SearchFiltersBar
        q={q}
        onQ={onQ}
        filters={filters}
        onFilter={setFilter}
        rooms={rooms.data ?? []}
        models={models.data ?? []}
      />
      {results.data ? (
        <SearchResults result={results.data} filters={filters} models={models.data ?? []} />
      ) : (
        <p className="loading" aria-busy="true">
          Loading…
        </p>
      )}
      {creating && <DeviceDialog onClose={() => setCreating(false)} />}
    </>
  );
}

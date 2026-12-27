import { useHardwareModels } from '../../api/hardware-models.queries';
import { useAllRooms } from '../../api/rooms.queries';
import { useSearch } from '../../api/search.queries';
import { PageQuery } from '../../ui/PageQuery';
import { WorkHead } from '../../ui/WorkHead';
import { SearchFiltersBar } from './SearchFiltersBar';
import { SearchResults } from './SearchResults';
import { useSearchFiltersInUrl } from './useSearchFiltersInUrl';

/** Everything the user can see. The filters live in the address, so a search can be shared. */
export function SearchPage() {
  const { filters, q, setQ, setFilter } = useSearchFiltersInUrl();
  const rooms = useAllRooms();
  const models = useHardwareModels();
  const results = useSearch(filters);

  return (
    <>
      <WorkHead eyebrow="Devices, switches and PDUs you can see" title="Search" />
      {/* Outside PageQuery on purpose: a failing filter must not drop the text box and what was typed in it. */}
      <SearchFiltersBar
        q={q}
        onQ={setQ}
        filters={filters}
        onFilter={setFilter}
        rooms={rooms.data ?? []}
        models={models.data ?? []}
      />
      <PageQuery title="search" queries={[rooms, models, results]}>
        {() => <SearchResults result={results.data!} filters={filters} models={models.data ?? []} />}
      </PageQuery>
    </>
  );
}

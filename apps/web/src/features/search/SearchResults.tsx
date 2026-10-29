import { type HardwareModelDto, type SearchFilters, type SearchResultDto } from '@simbox/contracts';
import { Table } from '../../ui/Table';
import { ResultRow } from './ResultRow';
import { shareLink } from './searchParams';
import { ShareLine } from './ShareLine';

/** Results and the link to them. */
export function SearchResults({
  result,
  filters,
  models,
}: {
  result: SearchResultDto;
  filters: SearchFilters;
  models: HardwareModelDto[];
}) {
  return (
    <div id="results">
      <ShareLine total={result.total} link={shareLink(filters)} />
      <Table
        heads={['Name', 'Kind', 'Model', 'Project', 'Placement', 'Where', 'Networks', 'Tags']}
        empty="Nothing matches these filters."
      >
        {result.rows.map((r) => (
          <ResultRow key={`${r.kind}:${r.id}`} row={r} models={models} />
        ))}
      </Table>
    </div>
  );
}

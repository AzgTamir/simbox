import { type HardwareModelDto, type SearchFilters, type SearchResultDto } from '@simbox/contracts';
import { useMemo } from 'react';
import { indexById } from '../../ui/lookup';
import { Table } from '../../ui/Table';
import { ResultRow } from './ResultRow';
import { shareLink } from './searchParams';
import { ShareLine } from './ShareLine';

export function SearchResults({
  result,
  filters,
  models,
}: {
  result: SearchResultDto;
  filters: SearchFilters;
  models: HardwareModelDto[];
}) {
  const modelsById = useMemo(() => indexById(models), [models]);
  return (
    <div id="results">
      <ShareLine total={result.total} link={shareLink(filters)} />
      <Table
        heads={['Name', 'Kind', 'Model', 'Project', 'Placement', 'Where', 'Networks', 'Tags']}
        empty="Nothing matches these filters."
      >
        {result.rows.map((r) => (
          <ResultRow
            key={`${r.kind}:${r.id}`}
            row={r}
            model={r.hardwareModelId ? modelsById.get(r.hardwareModelId) : undefined}
          />
        ))}
      </Table>
    </div>
  );
}

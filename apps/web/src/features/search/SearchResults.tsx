import { type HardwareModelDto, ObjectKind, type SearchFilters, type SearchResultDto } from '@simbox/contracts';
import { useState } from 'react';
import { plural } from '../../ui/format';
import { Table } from '../../ui/Table';
import { BulkEditDialog } from '../bulk-edit/BulkEditDialog';
import { ResultRow } from './ResultRow';
import { shareLink } from './searchParams';
import { ShareLine } from './ShareLine';

/** Results, the link to them, and the selection for bulk edit (devices you can edit only). */
export function SearchResults({
  result,
  filters,
  models,
}: {
  result: SearchResultDto;
  filters: SearchFilters;
  models: HardwareModelDto[];
}) {
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState(false);
  const editable = result.rows.filter((r) => r.kind === ObjectKind.Device && r.canEdit).map((r) => r.id);
  /** Rows that left the results drop out of the selection. */
  const selected = editable.filter((id) => picked.has(id));
  const allOn = editable.length > 0 && selected.length === editable.length;

  const select = (id: string, on: boolean) =>
    setPicked((s) => {
      const next = new Set(s);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  const selectAll = (on: boolean) => setPicked(on ? new Set(editable) : new Set());

  const selectAllBox = (
    <input
      type="checkbox"
      aria-label="Select every device you can edit"
      checked={allOn}
      disabled={!editable.length}
      onChange={(e) => selectAll(e.target.checked)}
    />
  );

  return (
    <div id="results">
      <ShareLine total={result.total} link={shareLink(filters)} />
      <Table
        heads={[selectAllBox, 'Name', 'Kind', 'Model', 'Project', 'Placement', 'Where', 'Networks', 'Tags']}
        empty="Nothing matches these filters."
      >
        {result.rows.map((r) => (
          <ResultRow
            key={`${r.kind}:${r.id}`}
            row={r}
            models={models}
            selected={selected.includes(r.id)}
            onSelect={select}
          />
        ))}
      </Table>
      {selected.length > 0 && (
        <div className="bulkbar">
          <span>{plural(selected.length, 'device')} selected</span>
          <span className="tools">
            <button className="btn sm" type="button" onClick={() => setEditing(true)}>
              Bulk edit…
            </button>
            <button className="btn sm" type="button" onClick={() => setPicked(new Set())}>
              Clear
            </button>
          </span>
        </div>
      )}
      {editing && (
        <BulkEditDialog
          ids={selected}
          models={models}
          onClose={() => setEditing(false)}
          onDone={() => setPicked(new Set())}
        />
      )}
    </div>
  );
}

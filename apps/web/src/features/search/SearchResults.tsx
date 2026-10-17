import { Checkbox, Paper } from '@mui/material';
import { type HardwareModelDto, ObjectKind, type SearchFilters, type SearchResultDto } from '@simbox/contracts';
import { useState } from 'react';
import { plural } from '../../ui/format';
import { Table } from '../../ui/Table';
import { BulkEditDialog } from '../bulk-edit/BulkEditDialog';
import { ResultRow } from './ResultRow';
import { shareLink } from './searchParams';
import { ShareLine } from './ShareLine';
import { Button } from '../../ui/Button';
import { Tools } from '../../ui/layout';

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
    <Checkbox
      size="small"
      checked={allOn}
      disabled={!editable.length}
      onChange={(e) => selectAll(e.target.checked)}
      slotProps={{ input: { 'aria-label': 'Select every device you can edit' } }}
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
        <Paper
          elevation={0}
          sx={{
            position: 'sticky',
            bottom: 12,
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
            alignItems: 'center',
            justifyContent: 'space-between',
            bgcolor: 'text.primary',
            color: 'background.default',
            px: '14px',
            py: '10px',
            borderRadius: '8px',
            boxShadow: 'var(--shadow)',
            '& .MuiButton-root, & .MuiButton-root:hover': {
              color: 'inherit',
              borderColor: 'currentColor',
              backgroundColor: 'transparent',
            },
          }}
        >
          <span>{plural(selected.length, 'device')} selected</span>
          <Tools component="span">
            <Button small onClick={() => setEditing(true)}>
              Bulk edit…
            </Button>
            <Button small onClick={() => setPicked(new Set())}>
              Clear
            </Button>
          </Tools>
        </Paper>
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

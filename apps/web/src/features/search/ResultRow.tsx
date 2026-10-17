import { Checkbox, TableCell, TableRow } from '@mui/material';
import { type HardwareModelDto, ObjectKind, type SearchRowDto } from '@simbox/contracts';
import { useLab } from '../../capabilities/LabContext';
import { OpenLink } from '../../object-kinds/OpenLink';
import { kindLabel } from '../../object-kinds/kinds';
import { modelLabel, nameOf, namesOf } from '../../ui/format';
import { PlacementChip } from '../../ui/chips';

export function ResultRow({
  row,
  models,
  selected,
  onSelect,
}: {
  row: SearchRowDto;
  models: HardwareModelDto[];
  selected: boolean;
  onSelect: (id: string, on: boolean) => void;
}) {
  const { ref } = useLab();
  const isDevice = row.kind === ObjectKind.Device;
  const model = models.find((m) => m.id === row.hardwareModelId);
  return (
    <TableRow selected={selected}>
      <TableCell>
        {isDevice && (
          <Checkbox
            size="small"
            checked={selected}
            disabled={!row.canEdit}
            title={row.canEdit ? undefined : 'View only'}
            onChange={(e) => onSelect(row.id, e.target.checked)}
            slotProps={{ input: { 'aria-label': `Select ${row.name}` } }}
          />
        )}
      </TableCell>
      <TableCell>
        <OpenLink kind={row.kind} id={row.id} name={row.name} />
      </TableCell>
      <TableCell>{kindLabel(row.kind)}</TableCell>
      <TableCell>{modelLabel(model)}</TableCell>
      <TableCell>{row.projectId ? nameOf(ref.projects, row.projectId) : <span className="muted">—</span>}</TableCell>
      <TableCell>
        <PlacementChip placement={row.placement} />
      </TableCell>
      <TableCell>{row.where}</TableCell>
      <TableCell>{namesOf(ref.networks, row.networkIds)}</TableCell>
      <TableCell>{namesOf(ref.tags, row.tagIds)}</TableCell>
    </TableRow>
  );
}

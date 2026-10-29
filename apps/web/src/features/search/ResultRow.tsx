import { TableCell, TableRow } from '@mui/material';
import { type HardwareModelDto, type SearchRowDto } from '@simbox/contracts';
import { useLab } from '../../capabilities/LabContext';
import { OpenLink } from '../../object-kinds/OpenLink';
import { kindLabel } from '../../object-kinds/kinds';
import { modelLabel, nameOf, namesOf } from '../../ui/format';
import { PlacementChip } from '../../ui/chips';

export function ResultRow({ row, models }: { row: SearchRowDto; models: HardwareModelDto[] }) {
  const { ref } = useLab();
  const model = models.find((m) => m.id === row.hardwareModelId);
  return (
    <TableRow>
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

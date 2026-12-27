import { TableCell, TableRow } from '@mui/material';
import { type HardwareModelDto, type SearchRowDto } from '@simbox/contracts';
import { useLab } from '../../lab/LabContext';
import { kindLabel } from '../../object-kinds/kinds';
import { OpenLink } from '../../object-kinds/OpenLink';
import { PlacementChip } from '../../ui/chips';
import { EMPTY, modelLabel, nameOf, namesOf } from '../../ui/format';

export function ResultRow({ row, model }: { row: SearchRowDto; model: HardwareModelDto | undefined }) {
  const { ref } = useLab();
  return (
    <TableRow>
      <TableCell>
        <OpenLink kind={row.kind} id={row.id} name={row.name} />
      </TableCell>
      <TableCell>{kindLabel(row.kind)}</TableCell>
      <TableCell>{modelLabel(model)}</TableCell>
      <TableCell>
        {row.projectId ? nameOf(ref.projects, row.projectId) : <span className="muted">{EMPTY}</span>}
      </TableCell>
      <TableCell>
        <PlacementChip placement={row.placement} />
      </TableCell>
      <TableCell>{row.where}</TableCell>
      <TableCell>{namesOf(ref.networks, row.networkIds)}</TableCell>
      <TableCell>{namesOf(ref.tags, row.tagIds)}</TableCell>
    </TableRow>
  );
}

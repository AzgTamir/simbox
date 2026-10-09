import { type HardwareModelDto, ObjectKind, type SearchRowDto } from '@simbox/contracts';
import { useLab } from '../../capabilities/LabContext';
import { OpenLink } from '../../object-kinds/OpenLink';
import { kindLabel, placementLabel } from '../../object-kinds/kinds';
import { modelLabel, nameOf, namesOf } from '../../ui/format';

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
    <tr className={selected ? 'sel' : undefined}>
      <td>
        {isDevice && (
          <input
            type="checkbox"
            aria-label={`Select ${row.name}`}
            checked={selected}
            disabled={!row.canEdit}
            title={row.canEdit ? undefined : 'View only'}
            onChange={(e) => onSelect(row.id, e.target.checked)}
          />
        )}
      </td>
      <td>
        <OpenLink kind={row.kind} id={row.id} name={row.name} />
      </td>
      <td>{kindLabel(row.kind)}</td>
      <td>{modelLabel(model)}</td>
      <td>{row.projectId ? nameOf(ref.projects, row.projectId) : <span className="muted">—</span>}</td>
      <td>
        <span className={`chip pl-${row.placement}`}>{placementLabel[row.placement] ?? row.placement}</span>
      </td>
      <td>{row.where}</td>
      <td>{namesOf(ref.networks, row.networkIds)}</td>
      <td>{namesOf(ref.tags, row.tagIds)}</td>
    </tr>
  );
}

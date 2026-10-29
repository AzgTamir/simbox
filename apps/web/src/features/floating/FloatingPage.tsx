import { TableCell, TableRow } from '@mui/material';
import { type FloatingDeviceDto, type HardwareModelDto, ObjectKind } from '@simbox/contracts';
import { useFloating } from '../../api/devices.queries';
import { useHardwareModels } from '../../api/hardware-models.queries';
import { useLab } from '../../capabilities/LabContext';
import { OpenLink } from '../../object-kinds/OpenLink';
import { modelLabel, nameOf } from '../../ui/format';
import { PageQuery } from '../../ui/PageQuery';
import { Table } from '../../ui/Table';
import { WorkHead } from '../../ui/WorkHead';

/** Devices that aren't in a rack and aren't on an office switch. Always one table, even when empty. */
export function FloatingPage() {
  const floating = useFloating();
  const models = useHardwareModels();
  return (
    <>
      <WorkHead eyebrow="Not placed yet" title="Floating devices" />
      <p className="hint">Devices that aren&apos;t in a rack and aren&apos;t wired to an office switch.</p>
      <PageQuery title="floating devices" queries={[floating, models]}>
        {() => <FloatingTable list={floating.data ?? []} models={models.data ?? []} />}
      </PageQuery>
    </>
  );
}

function FloatingTable({ list, models }: { list: FloatingDeviceDto[]; models: HardwareModelDto[] }) {
  const { ref } = useLab();
  const modelOf = (d: FloatingDeviceDto) => models.find((m) => m.id === d.hardwareModelId);
  return (
    <Table
      heads={['Name', 'Project', 'Hardware model', 'Size', 'Claimed']}
      empty="No floating devices. Everything has a place."
    >
      {list.map((d) => (
        <TableRow key={d.id}>
          <TableCell>
            <OpenLink kind={ObjectKind.Device} id={d.id} name={d.name} />
          </TableCell>
          <TableCell>{d.projectId ? nameOf(ref.projects, d.projectId) : <span className="muted">—</span>}</TableCell>
          <TableCell>{modelLabel(modelOf(d))}</TableCell>
          <TableCell className="num">{d.uHeight}U</TableCell>
          <TableCell className="num">{d.claimedTime || '—'}</TableCell>
        </TableRow>
      ))}
    </Table>
  );
}

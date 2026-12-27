import { TableCell, TableRow } from '@mui/material';
import { type FloatingDeviceDto, type HardwareModelDto, ObjectKind } from '@simbox/contracts';
import { useMemo } from 'react';
import { useFloating } from '../../api/devices.queries';
import { useHardwareModels } from '../../api/hardware-models.queries';
import { useLab } from '../../lab/LabContext';
import { OpenLink } from '../../object-kinds/OpenLink';
import { EMPTY, modelLabel, nameOf } from '../../ui/format';
import { indexById } from '../../ui/lookup';
import { PageQuery } from '../../ui/PageQuery';
import { Table } from '../../ui/Table';
import { WorkHead } from '../../ui/WorkHead';

export function FloatingPage() {
  const floating = useFloating();
  const models = useHardwareModels();
  return (
    <>
      <WorkHead eyebrow="Not placed yet" title="Floating devices" />
      <p className="hint">Devices that aren&apos;t in a rack and aren&apos;t wired to an office switch.</p>
      <PageQuery title="floating devices" queries={[floating, models]}>
        {() => <FloatingTable devices={floating.data ?? []} models={models.data ?? []} />}
      </PageQuery>
    </>
  );
}

function FloatingTable({ devices, models }: { devices: FloatingDeviceDto[]; models: HardwareModelDto[] }) {
  const { ref } = useLab();
  const modelsById = useMemo(() => indexById(models), [models]);
  return (
    <Table
      heads={['Name', 'Project', 'Hardware model', 'Size', 'Claimed']}
      empty="No floating devices. Everything has a place."
    >
      {devices.map((d) => (
        <TableRow key={d.id}>
          <TableCell>
            <OpenLink kind={ObjectKind.Device} id={d.id} name={d.name} />
          </TableCell>
          <TableCell>
            {d.projectId ? nameOf(ref.projects, d.projectId) : <span className="muted">{EMPTY}</span>}
          </TableCell>
          <TableCell>{modelLabel(d.hardwareModelId ? modelsById.get(d.hardwareModelId) : null)}</TableCell>
          <TableCell className="num">{d.uHeight}U</TableCell>
          <TableCell className="num">{d.claimedTime || EMPTY}</TableCell>
        </TableRow>
      ))}
    </Table>
  );
}

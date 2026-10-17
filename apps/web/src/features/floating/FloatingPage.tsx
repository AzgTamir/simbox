import { TableCell, TableRow } from '@mui/material';
import { type FloatingDeviceDto, type HardwareModelDto, ObjectKind } from '@simbox/contracts';
import { useState } from 'react';
import { useFloating } from '../../api/devices.queries';
import { useHardwareModels } from '../../api/hardware-models.queries';
import { useLab } from '../../capabilities/LabContext';
import { OpenLink } from '../../object-kinds/OpenLink';
import { modelLabel, nameOf } from '../../ui/format';
import { PageQuery } from '../../ui/PageQuery';
import { Table } from '../../ui/Table';
import { WorkHead } from '../../ui/WorkHead';
import { usePutInRack } from '../carry/usePutInRack';
import { DeviceDialog } from '../devices/DeviceDialog';
import { MoveDialog } from '../racks/MoveDialog';
import { type PlaceSubject, subjectFromFloating } from '../racks/subject';
import { Button } from '../../ui/Button';

/** Devices that aren't in a rack and aren't on an office switch. Always one table, even when empty. */
export function FloatingPage() {
  const floating = useFloating();
  const models = useHardwareModels();
  const { caps } = useLab();
  const [creating, setCreating] = useState(false);
  return (
    <>
      <WorkHead eyebrow="Not placed yet" title="Floating devices">
        {caps.create.device && (
          <Button primary onClick={() => setCreating(true)}>
            + Device
          </Button>
        )}
      </WorkHead>
      <p className="hint">
        Devices that aren&apos;t in a rack and aren&apos;t wired to an office switch. Put one in a rack, or open it and
        connect a port to an office switch.
      </p>
      <PageQuery title="floating devices" queries={[floating, models]}>
        {() => <FloatingTable list={floating.data ?? []} models={models.data ?? []} />}
      </PageQuery>
      {creating && <DeviceDialog onClose={() => setCreating(false)} />}
    </>
  );
}

function FloatingTable({ list, models }: { list: FloatingDeviceDto[]; models: HardwareModelDto[] }) {
  const { ref } = useLab();
  const putInRack = usePutInRack();
  const [typing, setTyping] = useState<PlaceSubject | null>(null);
  const modelOf = (d: FloatingDeviceDto) => models.find((m) => m.id === d.hardwareModelId);
  const put = (d: FloatingDeviceDto) => {
    /** Depth comes from the model (scratch devices are half depth); the API checks it again on drop. */
    const s = subjectFromFloating(d, modelOf(d)?.isFullDepth ?? false);
    if (!putInRack(s)) setTyping(s);
  };
  return (
    <>
      <Table
        heads={['Name', 'Project', 'Hardware model', 'Size', 'Claimed', '']}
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
            <TableCell>
              {d.canEdit ? (
                <Button primary small onClick={() => put(d)}>
                  Put in a rack
                </Button>
              ) : (
                <span className="hint">View only</span>
              )}
            </TableCell>
          </TableRow>
        ))}
      </Table>
      {typing && <MoveDialog subject={typing} onClose={() => setTyping(null)} />}
    </>
  );
}

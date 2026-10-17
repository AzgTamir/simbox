import { TableCell, TableRow } from '@mui/material';
import { type HardwareModelDto, ObjectKind } from '@simbox/contracts';
import { useState } from 'react';
import { toApiError } from '../../api/api-error';
import { useDeleteHardwareModel, useHardwareModels } from '../../api/hardware-models.queries';
import { useLab } from '../../capabilities/LabContext';
import { kindLabel } from '../../object-kinds/kinds';
import { modelLabel } from '../../ui/format';
import { PageQuery } from '../../ui/PageQuery';
import { Table } from '../../ui/Table';
import { useToast } from '../../ui/toasts/ToastProvider';
import { useDialog } from '../../ui/useDialog';
import { WorkHead } from '../../ui/WorkHead';
import { DeviceDialog } from '../devices/DeviceDialog';
import { ModelDialog } from './ModelDialog';
import { Button } from '../../ui/Button';
import { Tools } from '../../ui/layout';

/** One catalog for devices, switches and PDUs. */
export function HardwareModelsPage() {
  const q = useHardwareModels();
  const { caps } = useLab();
  const [adding, setAdding] = useState(false);
  return (
    <PageQuery title="hardware models" queries={[q]}>
      {() => (
        <>
          <WorkHead eyebrow="Catalog" title="Hardware models">
            {caps.create.hardwareModel && (
              <Button primary onClick={() => setAdding(true)}>
                + Hardware model
              </Button>
            )}
          </WorkHead>
          <p className="hint">
            One catalog for devices, switches and PDUs. A model sets the height, the depth and how many ports or outlets
            a new item gets.
          </p>
          <ModelTable models={q.data ?? []} />
          {adding && <ModelDialog onClose={() => setAdding(false)} />}
        </>
      )}
    </PageQuery>
  );
}

function ModelTable({ models }: { models: HardwareModelDto[] }) {
  const { caps } = useLab();
  const dialog = useDialog<string>();
  const remove = useDeleteHardwareModel();
  const toast = useToast();
  const onDelete = async (m: HardwareModelDto) => {
    try {
      await remove.mutateAsync(m.id);
      toast.show(`${modelLabel(m)} deleted.`);
    } catch (e) {
      toast.showError(`Couldn't delete ${modelLabel(m)}`, toApiError(e));
    }
  };
  return (
    <>
      <Table
        heads={['Make', 'Model', 'Used for', 'Height', 'Full depth', 'Ports', 'In use', '']}
        empty="No hardware models yet."
      >
        {models.map((m) => (
          <TableRow key={m.id}>
            <TableCell>{m.manufacturer}</TableCell>
            <TableCell className="mono">{m.model}</TableCell>
            <TableCell>{kindLabel(m.kind)}</TableCell>
            <TableCell className="num">{m.uHeight}U</TableCell>
            <TableCell>{m.isFullDepth ? 'Yes' : 'No'}</TableCell>
            <TableCell className="num">
              {m.kind === ObjectKind.Pdu ? `${m.outletCount ?? 0} outlets` : `${m.portCount ?? 0} ports`}
            </TableCell>
            <TableCell className="num">{m.inUse}</TableCell>
            <TableCell>
              <Tools component="span">
                {m.kind === ObjectKind.Device && caps.create.device && (
                  <Button small onClick={() => dialog.show(m.id)}>
                    New device
                  </Button>
                )}
                {caps.create.hardwareModel && (
                  <Button
                    danger
                    small

                    disabled={m.inUse > 0}
                    title={m.inUse > 0 ? 'Only unused hardware models can be deleted' : undefined}
                    onClick={() => void onDelete(m)}
                  >
                    Delete
                  </Button>
                )}
              </Tools>
            </TableCell>
          </TableRow>
        ))}
      </Table>
      {dialog.open && <DeviceDialog presetModelId={dialog.open} onClose={dialog.close} />}
    </>
  );
}

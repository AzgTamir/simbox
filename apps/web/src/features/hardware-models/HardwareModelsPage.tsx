import { type HardwareModelDto, ObjectKind } from '@simbox/contracts';
import { useState } from 'react';
import { toApiError } from '../../api/api-error';
import { useDeleteHardwareModel, useHardwareModels } from '../../api/hardware-models.api';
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
              <button className="btn primary" type="button" onClick={() => setAdding(true)}>
                + Hardware model
              </button>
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
          <tr key={m.id}>
            <td>{m.manufacturer}</td>
            <td className="mono">{m.model}</td>
            <td>{kindLabel(m.kind)}</td>
            <td className="num">{m.uHeight}U</td>
            <td>{m.isFullDepth ? 'Yes' : 'No'}</td>
            <td className="num">
              {m.kind === ObjectKind.Pdu ? `${m.outletCount ?? 0} outlets` : `${m.portCount ?? 0} ports`}
            </td>
            <td className="num">{m.inUse}</td>
            <td>
              <span className="tools">
                {m.kind === ObjectKind.Device && caps.create.device && (
                  <button className="btn sm" type="button" onClick={() => dialog.show(m.id)}>
                    New device
                  </button>
                )}
                {caps.create.hardwareModel && (
                  <button
                    className="btn sm danger"
                    type="button"
                    disabled={m.inUse > 0}
                    title={m.inUse > 0 ? 'Only unused hardware models can be deleted' : undefined}
                    onClick={() => void onDelete(m)}
                  >
                    Delete
                  </button>
                )}
              </span>
            </td>
          </tr>
        ))}
      </Table>
      {dialog.open && <DeviceDialog presetModelId={dialog.open} onClose={dialog.close} />}
    </>
  );
}

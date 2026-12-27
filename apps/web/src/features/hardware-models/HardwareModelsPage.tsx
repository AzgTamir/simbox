import { TableCell, TableRow } from '@mui/material';
import { type HardwareModelDto } from '@simbox/contracts';
import { useHardwareModels } from '../../api/hardware-models.queries';
import { kindLabel } from '../../object-kinds/kinds';
import { PageQuery } from '../../ui/PageQuery';
import { Table } from '../../ui/Table';
import { WorkHead } from '../../ui/WorkHead';
import { layoutLabel } from '../faceplate/portLayout';
import { connectorCount } from './connectorCount';

/** Read-only: models are managed in SIMS. */
export function HardwareModelsPage() {
  const models = useHardwareModels();
  return (
    <PageQuery title="hardware models" queries={[models]}>
      {() => (
        <>
          <WorkHead eyebrow="Catalog" title="Hardware models" />
          <p className="hint">
            One catalog for devices, switches and PDUs: the height, the depth and how many ports or outlets each model
            has.
          </p>
          <ModelTable models={models.data ?? []} />
        </>
      )}
    </PageQuery>
  );
}

function ModelTable({ models }: { models: HardwareModelDto[] }) {
  return (
    <Table
      heads={['Make', 'Model', 'Used for', 'Height', 'Full depth', 'Ports', 'Port layout', 'In use']}
      empty="No hardware models yet."
    >
      {models.map((m) => (
        <TableRow key={m.id}>
          <TableCell>{m.manufacturer}</TableCell>
          <TableCell className="mono">{m.model}</TableCell>
          <TableCell>{kindLabel(m.kind)}</TableCell>
          <TableCell className="num">{m.uHeight}U</TableCell>
          <TableCell>{m.isFullDepth ? 'Yes' : 'No'}</TableCell>
          <TableCell className="num">{connectorCount(m)}</TableCell>
          <TableCell>{layoutLabel(m.portLayout)}</TableCell>
          <TableCell className="num">{m.inUse}</TableCell>
        </TableRow>
      ))}
    </Table>
  );
}

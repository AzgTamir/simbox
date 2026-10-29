import { TableCell, TableRow } from '@mui/material';
import { type DeviceItem, type ItemDetailDto } from '@simbox/contracts';
import { useLab } from '../../capabilities/LabContext';
import { nameOf } from '../../ui/format';
import { Table } from '../../ui/Table';
import { RelatedLink } from '../items/RelatedLink';

/** The device's ports: the network on each and where it's plugged in. */
export function DevicePorts({ detail, device }: { detail: ItemDetailDto; device: DeviceItem }) {
  const { ref } = useLab();
  return (
    <section>
      <h3 className="sub">Ports</h3>
      <Table heads={['#', 'Port', 'Network', 'MAC annotation', 'Switch · port']} empty="No ports.">
        {device.ports.map((p) => (
          <TableRow key={p.portNumber}>
            <TableCell className="num">{p.portNumber}</TableCell>
            <TableCell className="mono">{p.name}</TableCell>
            <TableCell>{nameOf(ref.networks, p.networkId)}</TableCell>
            <TableCell className="mono">{p.macAnnotation || '—'}</TableCell>
            <TableCell>
              {p.switchPort ? (
                <>
                  <RelatedLink detail={detail} id={p.switchPort.switchId} /> · {p.switchPort.portNumber}
                </>
              ) : (
                <span className="muted">—</span>
              )}
            </TableCell>
          </TableRow>
        ))}
      </Table>
    </section>
  );
}

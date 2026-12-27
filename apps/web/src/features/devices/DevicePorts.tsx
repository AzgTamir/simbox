import { TableCell, TableRow } from '@mui/material';
import { type DeviceItem, type ItemDetailDto } from '@simbox/contracts';
import { useLab } from '../../lab/LabContext';
import { EMPTY, nameOf } from '../../ui/format';
import { Table } from '../../ui/Table';
import { Faceplate } from '../faceplate/Faceplate';
import { layoutOf } from '../faceplate/portLayout';
import { RelatedLink } from '../item-details/RelatedLink';

const none = <span className="muted">{EMPTY}</span>;

export function DevicePorts({ detail, device }: { detail: ItemDetailDto; device: DeviceItem }) {
  const { ref } = useLab();
  return (
    <section>
      <h3 className="sub">Ports</h3>
      {device.ports.length > 0 && (
        <Faceplate
          layout={layoutOf(detail)}
          slots={device.ports.map((p) => ({
            n: p.portNumber,
            label: p.name,
            far: p.switchPort ? detail.related[p.switchPort.switchId] : undefined,
            farNote: p.switchPort ? `port ${p.switchPort.portNumber}` : undefined,
          }))}
        />
      )}
      <Table
        heads={['#', 'Port', 'Network', 'MAC annotation', 'Switch', 'Switch port']}
        centered={[5]}
        compact
        empty="No ports."
      >
        {device.ports.map((p) => (
          <TableRow key={p.portNumber}>
            <TableCell className="num">{p.portNumber}</TableCell>
            <TableCell className="mono">{p.name}</TableCell>
            <TableCell sx={{ whiteSpace: 'nowrap' }}>{nameOf(ref.networks, p.networkId)}</TableCell>
            <TableCell className="mono" sx={{ fontSize: 13.5, whiteSpace: 'nowrap' }}>
              {p.macAnnotation || EMPTY}
            </TableCell>
            <TableCell>{p.switchPort ? <RelatedLink detail={detail} id={p.switchPort.switchId} /> : none}</TableCell>
            <TableCell align="center" className="num">
              {p.switchPort?.portNumber ?? none}
            </TableCell>
          </TableRow>
        ))}
      </Table>
    </section>
  );
}

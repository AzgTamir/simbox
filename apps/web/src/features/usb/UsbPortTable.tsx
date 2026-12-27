import { Chip, TableCell, TableRow } from '@mui/material';
import { type UsbPortDto } from '@simbox/contracts';
import { EMPTY } from '../../ui/format';
import { Tools } from '../../ui/layout';
import { Table } from '../../ui/Table';

const orEmpty = (v: string) => v || EMPTY;

export function UsbPortTable({ ports }: { ports: UsbPortDto[] }) {
  const used = ports.filter((p) => p.attachments.length).length;
  return (
    <>
      <Tools>
        <Chip size="small" label={`${used}/${ports.length}`} title="Ports in use" />
      </Tools>
      <Table
        heads={['Port', 'Client ID', 'Product', 'Manufacturer', 'Serial number', 'USB']}
        empty="This USB switch has no ports."
      >
        {ports.flatMap(portRows)}
      </Table>
    </>
  );
}

/** A free port is one row; a port with devices has one row per device, the port's own cells spanning them. */
function portRows(p: UsbPortDto, index: number) {
  const key = `${p.portNumber}-${index}`;
  const span = Math.max(p.attachments.length, 1);
  const portCells = (
    <>
      <TableCell className="num" rowSpan={span} sx={{ verticalAlign: 'top' }}>
        {p.portNumber}
      </TableCell>
      <TableCell className="mono" rowSpan={span} sx={{ verticalAlign: 'top' }}>
        {orEmpty(p.clientId)}
      </TableCell>
    </>
  );
  if (!p.attachments.length) {
    return [
      <TableRow key={key}>
        {portCells}
        <TableCell colSpan={4} className="muted">
          Free
        </TableCell>
      </TableRow>,
    ];
  }
  return p.attachments.map((a, i) => (
    <TableRow key={`${key}-${i}`}>
      {i === 0 && portCells}
      <TableCell>{orEmpty(a.product)}</TableCell>
      <TableCell>{orEmpty(a.manufacture)}</TableCell>
      <TableCell className="mono">{orEmpty(a.serialNumber)}</TableCell>
      <TableCell className="mono">{orEmpty(a.usb)}</TableCell>
    </TableRow>
  ));
}

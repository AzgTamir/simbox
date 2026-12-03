import { Chip, Stack, TableCell, TableRow, Typography } from '@mui/material';
import { type UsbAttachmentDto, type UsbPortDto, type UsbSwitchDto } from '@simbox/contracts';
import { useId, useState } from 'react';
import { toApiError } from '../../api/api-error';
import { useUsbPorts } from '../../api/usb-switches.queries';
import { Button } from '../../ui/Button';
import { Panel, Tools } from '../../ui/layout';
import { Loading } from '../../ui/Loading';
import { Table } from '../../ui/Table';

/** One USB switch on the USB switches page. Its ports load when you open it. */
export function UsbSwitchCard({ usbSwitch: s }: { usbSwitch: UsbSwitchDto }) {
  const [open, setOpen] = useState(false);
  const portsId = useId();
  return (
    <Panel component="article" aria-label={s.name}>
      <Stack direction="row" flexWrap="wrap" justifyContent="space-between" alignItems="flex-start" gap="10px">
        <div>
          <Typography variant="h3" component="h2" fontSize={19}>
            {s.name}
          </Typography>
          <p className="muted hint">
            {[s.ip || 'no IP', s.type, s.creator && `created by ${s.creator}`].filter(Boolean).join(' · ')}
          </p>
        </div>
        <Tools>
          <Button small aria-expanded={open} aria-controls={portsId} onClick={() => setOpen((o) => !o)}>
            {open ? 'Hide ports' : 'Show ports'}
          </Button>
        </Tools>
      </Stack>
      <div id={portsId}>{open && <UsbPorts usbSwitchId={s.id} />}</div>
    </Panel>
  );
}

function UsbPorts({ usbSwitchId }: { usbSwitchId: string }) {
  const ports = useUsbPorts(usbSwitchId, true);
  if (ports.isError && !ports.data) {
    return (
      <Stack direction="row" alignItems="center" gap="10px" role="alert">
        <p className="hint">Couldn&apos;t load the ports. {toApiError(ports.error).message}</p>
        <Button small onClick={() => void ports.refetch()}>
          Try again
        </Button>
      </Stack>
    );
  }
  if (!ports.data) return <Loading label="Loading ports…" lines={2} />;
  return <PortTable ports={ports.data} />;
}

function PortTable({ ports }: { ports: UsbPortDto[] }) {
  const used = ports.filter((p) => p.attachments.length).length;
  return (
    <>
      <Tools>
        <Chip size="small" label={`${used}/${ports.length}`} title="Ports in use" />
      </Tools>
      <Table heads={['Port', 'Product', 'Manufacturer', 'Serial number', 'USB']} empty="This USB switch has no ports.">
        {ports.flatMap((p, i) => portRows(p, i))}
      </Table>
    </>
  );
}

const dash = (v: string) => v || '—';

/** A free port is one row; a port with USB devices plugged in has one row per device, the port number spanning them. */
function portRows(p: UsbPortDto, i: number) {
  const key = `${p.port}-${i}`;
  if (!p.attachments.length) {
    return [
      <TableRow key={key}>
        <TableCell className="num">{p.port}</TableCell>
        <TableCell colSpan={4} className="muted">
          Free
        </TableCell>
      </TableRow>,
    ];
  }
  return p.attachments.map((a: UsbAttachmentDto, j) => (
    <TableRow key={`${key}-${j}`}>
      {j === 0 && (
        <TableCell className="num" rowSpan={p.attachments.length} sx={{ verticalAlign: 'top' }}>
          {p.port}
        </TableCell>
      )}
      <TableCell>{dash(a.product)}</TableCell>
      <TableCell>{dash(a.manufacture)}</TableCell>
      <TableCell className="mono">{dash(a.serialNumber)}</TableCell>
      <TableCell className="mono">{dash(a.usb)}</TableCell>
    </TableRow>
  ));
}

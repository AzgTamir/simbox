import { TableCell, TableRow } from '@mui/material';
import { type DeviceItem, type DevicePort, type ItemDetailDto } from '@simbox/contracts';
import { useState } from 'react';
import { useLab } from '../../capabilities/LabContext';
import { nameOf } from '../../ui/format';
import { Table } from '../../ui/Table';
import { ConnectDialog } from '../connections/ConnectDialog';
import { useUnplug } from '../connections/useUnplug';
import { RelatedLink } from '../items/RelatedLink';
import { Button } from '../../ui/Button';

/** The device's ports: where each one is plugged in, with Unplug / Connect… for editors. */
export function DevicePorts({ detail, device }: { detail: ItemDetailDto; device: DeviceItem }) {
  const { ref } = useLab();
  const unplug = useUnplug();
  const [connecting, setConnecting] = useState<DevicePort | null>(null);
  const [busy, setBusy] = useState<number | null>(null);
  const can = detail.canEdit;

  const onUnplug = async (p: DevicePort) => {
    setBusy(p.portNumber);
    await unplug(device, p);
    setBusy(null);
  };

  return (
    <section>
      <h3 className="sub">Ports</h3>
      <Table heads={['#', 'Port', 'Network', 'MAC annotation', 'Switch · port', '']} empty="No ports.">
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
            <TableCell>
              {can &&
                (p.switchPort ? (
                  <Button
                    small

                    disabled={busy === p.portNumber}
                    onClick={() => void onUnplug(p)}
                  >
                    Unplug
                  </Button>
                ) : (
                  <Button small onClick={() => setConnecting(p)}>
                    Connect…
                  </Button>
                ))}
            </TableCell>
          </TableRow>
        ))}
      </Table>
      {connecting && <ConnectDialog device={device} port={connecting} onClose={() => setConnecting(null)} />}
    </section>
  );
}

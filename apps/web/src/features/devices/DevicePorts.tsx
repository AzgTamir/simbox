import { type DeviceItem, type DevicePort, type ItemDetailDto } from '@simbox/contracts';
import { useState } from 'react';
import { useLab } from '../../capabilities/LabContext';
import { nameOf } from '../../ui/format';
import { Table } from '../../ui/Table';
import { ConnectDialog } from '../connections/ConnectDialog';
import { useUnplug } from '../connections/useUnplug';
import { RelatedLink } from '../items/RelatedLink';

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
          <tr key={p.portNumber}>
            <td className="num">{p.portNumber}</td>
            <td className="mono">{p.name}</td>
            <td>{nameOf(ref.networks, p.networkId)}</td>
            <td className="mono">{p.macAnnotation || '—'}</td>
            <td>
              {p.switchPort ? (
                <>
                  <RelatedLink detail={detail} id={p.switchPort.switchId} /> · {p.switchPort.portNumber}
                </>
              ) : (
                <span className="muted">—</span>
              )}
            </td>
            <td>
              {can &&
                (p.switchPort ? (
                  <button
                    className="btn sm"
                    type="button"
                    disabled={busy === p.portNumber}
                    onClick={() => void onUnplug(p)}
                  >
                    Unplug
                  </button>
                ) : (
                  <button className="btn sm" type="button" onClick={() => setConnecting(p)}>
                    Connect…
                  </button>
                ))}
            </td>
          </tr>
        ))}
      </Table>
      {connecting && <ConnectDialog device={device} port={connecting} onClose={() => setConnecting(null)} />}
    </section>
  );
}

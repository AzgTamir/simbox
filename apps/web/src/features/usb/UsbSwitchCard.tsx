import { Stack, Typography } from '@mui/material';
import { type UsbSwitchDto } from '@simbox/contracts';
import { useId, useState } from 'react';
import { toApiError } from '../../api/api-error';
import { useUsbPorts } from '../../api/usb-switches.queries';
import { Button } from '../../ui/Button';
import { InlineError } from '../../ui/InlineError';
import { Panel, Tools } from '../../ui/layout';
import { Loading } from '../../ui/Loading';
import { UsbPortTable } from './UsbPortTable';

/** "10.40.1.21 · USB 3.0 · created by itzik.b"; missing parts are left out. */
export const usbSwitchSummary = (s: UsbSwitchDto): string =>
  [s.ip || 'no IP', s.type, s.creator && `created by ${s.creator}`].filter(Boolean).join(' · ');

/** One USB switch. Its ports load when it is opened. */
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
          <p className="muted hint">{usbSwitchSummary(s)}</p>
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
  const ports = useUsbPorts(usbSwitchId);
  if (ports.data) return <UsbPortTable ports={ports.data} />;
  if (ports.isError) {
    return (
      <InlineError
        title="Couldn't load the ports"
        error={toApiError(ports.error)}
        onRetry={() => void ports.refetch()}
      />
    );
  }
  return <Loading label="Loading ports…" lines={2} />;
}

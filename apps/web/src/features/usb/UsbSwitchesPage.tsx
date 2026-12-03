import { OutlinedInput, Stack } from '@mui/material';
import { type UsbSwitchDto } from '@simbox/contracts';
import { useState } from 'react';
import { useUsbSwitches } from '../../api/usb-switches.queries';
import { PageQuery } from '../../ui/PageQuery';
import { WorkHead } from '../../ui/WorkHead';
import { UsbSwitchCard } from './UsbSwitchCard';
import { filterUsbSwitches } from './usbSwitchFilter';

/** Every USB switch from SIMS. Open one to see its USB ports and every USB device plugged into each. */
export function UsbSwitchesPage() {
  const switches = useUsbSwitches();
  const [q, setQ] = useState('');
  return (
    <>
      <WorkHead eyebrow="Lab equipment" title="USB switches" />
      <p className="hint">USB switches have no room and never go in a rack. Open one to see what is plugged into it.</p>
      <PageQuery title="USB switches" queries={[switches]}>
        {() => <UsbSwitchList switches={switches.data ?? []} q={q} onQ={setQ} />}
      </PageQuery>
    </>
  );
}

function UsbSwitchList({ switches, q, onQ }: { switches: UsbSwitchDto[]; q: string; onQ: (q: string) => void }) {
  if (!switches.length) return <p className="hint">No USB switches yet.</p>;
  const shown = filterUsbSwitches(switches, q);
  const searching = q.trim() !== '';
  return (
    <Stack gap="14px">
      <OutlinedInput
        size="small"
        placeholder="Name, IP, type or creator"
        value={q}
        onChange={(e) => onQ(e.target.value)}
        slotProps={{ input: { type: 'search', 'aria-label': 'Search USB switches' } }}
      />
      {searching && (
        <p className="hint" role="status">
          {shown.length ? `${shown.length} of ${switches.length} USB switches` : `No USB switch matches “${q.trim()}”.`}
        </p>
      )}
      {shown.map((s) => (
        <UsbSwitchCard key={s.id} usbSwitch={s} />
      ))}
    </Stack>
  );
}

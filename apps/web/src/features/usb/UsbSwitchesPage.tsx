import { Stack } from '@mui/material';
import { type UsbSwitchDto } from '@simbox/contracts';
import { useState } from 'react';
import { useUsbSwitches } from '../../api/usb-switches.queries';
import { ListSearch } from '../../ui/ListSearch';
import { PageQuery } from '../../ui/PageQuery';
import { WorkHead } from '../../ui/WorkHead';
import { UsbSwitchCard } from './UsbSwitchCard';
import { filterUsbSwitches } from './usbSwitchFilter';

export function UsbSwitchesPage() {
  const switches = useUsbSwitches();
  return (
    <>
      <WorkHead eyebrow="Lab equipment" title="USB switches" />
      <p className="hint">USB switches have no room and never go in a rack. Open one to see what is plugged into it.</p>
      <PageQuery title="USB switches" queries={[switches]}>
        {() => <UsbSwitchList switches={switches.data ?? []} />}
      </PageQuery>
    </>
  );
}

function UsbSwitchList({ switches }: { switches: UsbSwitchDto[] }) {
  const [query, setQuery] = useState('');
  if (!switches.length) return <p className="hint">No USB switches yet.</p>;
  const shown = filterUsbSwitches(switches, query);
  return (
    <Stack gap="14px">
      <ListSearch
        label="Search USB switches"
        placeholder="Name, IP, type or creator"
        query={query}
        onQuery={setQuery}
        shown={shown.length}
        total={switches.length}
        noun="USB switches"
        noMatch={(q) => `No USB switch matches “${q}”.`}
      />
      {shown.map((s) => (
        <UsbSwitchCard key={s.id} usbSwitch={s} />
      ))}
    </Stack>
  );
}

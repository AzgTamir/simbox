import { OutlinedInput, Stack } from '@mui/material';
import { type OfficeSwitchCardDto } from '@simbox/contracts';
import { useState } from 'react';
import { useOfficeSwitches } from '../../api/switches.queries';
import { PageQuery } from '../../ui/PageQuery';
import { WorkHead } from '../../ui/WorkHead';
import { OfficeSwitchCard } from './OfficeSwitchCard';
import { filterOfficeSwitches } from './officeSwitchFilter';

/** Every office switch in one place, each with what is plugged into which port. Office switches have no room. */
export function OfficeSwitchesPage() {
  const switches = useOfficeSwitches();
  const [q, setQ] = useState('');
  return (
    <>
      <WorkHead eyebrow="Office network" title="Office switches" />
      <p className="hint">
        Office devices hang off an office switch. Office switches have no room and never go in a rack.
      </p>
      <PageQuery title="office switches" queries={[switches]}>
        {() => <OfficeSwitchList cards={switches.data ?? []} q={q} onQ={setQ} />}
      </PageQuery>
    </>
  );
}

function OfficeSwitchList({ cards, q, onQ }: { cards: OfficeSwitchCardDto[]; q: string; onQ: (q: string) => void }) {
  if (!cards.length) return <p className="hint">No office switches yet.</p>;
  const shown = filterOfficeSwitches(cards, q);
  const searching = q.trim() !== '';
  return (
    <Stack gap="14px">
      <OutlinedInput
        size="small"
        placeholder="Switch name or IP, or a device plugged into one"
        value={q}
        onChange={(e) => onQ(e.target.value)}
        slotProps={{ input: { type: 'search', 'aria-label': 'Search office switches' } }}
      />
      {searching && (
        <p className="hint" role="status">
          {shown.length
            ? `${shown.length} of ${cards.length} office switches`
            : `No office switch or plugged-in device matches “${q.trim()}”.`}
        </p>
      )}
      {shown.map(({ card, rows }) => (
        <OfficeSwitchCard key={card.switch.id} card={card} rows={rows} />
      ))}
    </Stack>
  );
}

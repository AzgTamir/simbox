import { Stack } from '@mui/material';
import { type OfficeSwitchCardDto } from '@simbox/contracts';
import { useState } from 'react';
import { useOfficeSwitches } from '../../api/switches.queries';
import { ListSearch } from '../../ui/ListSearch';
import { PageQuery } from '../../ui/PageQuery';
import { WorkHead } from '../../ui/WorkHead';
import { OfficeSwitchCard } from './OfficeSwitchCard';
import { filterOfficeSwitches } from './officeSwitchFilter';

export function OfficeSwitchesPage() {
  const switches = useOfficeSwitches();
  return (
    <>
      <WorkHead eyebrow="Office network" title="Office switches" />
      <p className="hint">
        Office devices hang off an office switch. Office switches have no room and never go in a rack.
      </p>
      <PageQuery title="office switches" queries={[switches]}>
        {() => <OfficeSwitchList cards={switches.data ?? []} />}
      </PageQuery>
    </>
  );
}

function OfficeSwitchList({ cards }: { cards: OfficeSwitchCardDto[] }) {
  const [query, setQuery] = useState('');
  if (!cards.length) return <p className="hint">No office switches yet.</p>;
  const shown = filterOfficeSwitches(cards, query);
  return (
    <Stack gap="14px">
      <ListSearch
        label="Search office switches"
        placeholder="Switch name or IP, or a device plugged into one"
        query={query}
        onQuery={setQuery}
        shown={shown.length}
        total={cards.length}
        noun="office switches"
        noMatch={(q) => `No office switch or plugged-in device matches “${q}”.`}
      />
      {shown.map(({ card, rows }) => (
        <OfficeSwitchCard key={card.switch.id} card={card} rows={rows} />
      ))}
    </Stack>
  );
}

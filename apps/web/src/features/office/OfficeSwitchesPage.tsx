import { Stack } from '@mui/material';
import { type OfficeSwitchCardDto } from '@simbox/contracts';
import { useOfficeSwitches } from '../../api/switches.queries';
import { PageQuery } from '../../ui/PageQuery';
import { WorkHead } from '../../ui/WorkHead';
import { OfficeSwitchCard } from './OfficeSwitchCard';

/** Every office switch in one place, each with what is plugged into which port. Office switches have no room. */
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
  if (!cards.length) return <p className="hint">No office switches yet.</p>;
  return (
    <Stack gap="14px">
      {cards.map((c) => (
        <OfficeSwitchCard key={c.switch.id} card={c} />
      ))}
    </Stack>
  );
}

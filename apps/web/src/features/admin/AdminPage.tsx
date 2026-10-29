import { useRackSpace } from '../../api/rack-space.queries';
import { useRacks } from '../../api/racks.queries';
import { useAllRooms } from '../../api/rooms.queries';
import { PageQuery } from '../../ui/PageQuery';
import { WorkHead } from '../../ui/WorkHead';
import { RackTable, RoomTable, SpaceTable } from './AdminTables';

/** Lab setup, read-only: rooms, racks and which project owns rack space. Everything is set up in SIMS. */
export function AdminPage() {
  const space = useRackSpace();
  const rooms = useAllRooms();
  const racks = useRacks();
  return (
    <PageQuery title="lab setup" queries={[space, rooms, racks]}>
      {() => (
        <>
          <WorkHead eyebrow="Lab setup" title="Admin" />
          <p className="hint">
            The only screen that shows which project owns rack space. Rooms, racks and rack space are set up in SIMS.
          </p>
          <h2 className="sub">Rack space</h2>
          <SpaceTable spaces={space.data ?? []} racks={racks.data ?? []} />
          <h2 className="sub">Rooms</h2>
          <RoomTable rooms={rooms.data ?? []} />
          <h2 className="sub">Racks</h2>
          <RackTable racks={racks.data ?? []} rooms={rooms.data ?? []} />
        </>
      )}
    </PageQuery>
  );
}

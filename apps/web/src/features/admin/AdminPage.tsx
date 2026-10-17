import { type RackSpaceDto } from '@simbox/contracts';
import { useRackSpace } from '../../api/rack-space.queries';
import { useRacks } from '../../api/racks.queries';
import { useAllRooms } from '../../api/rooms.queries';
import { useLab } from '../../capabilities/LabContext';
import { PageQuery } from '../../ui/PageQuery';
import { useDialog } from '../../ui/useDialog';
import { WorkHead } from '../../ui/WorkHead';
import { RackDialog } from '../racks/RackDialog';
import { RoomDialog } from '../rooms/RoomDialog';
import { SiteDialog } from '../sites/SiteDialog';
import { RackTable, RoomTable, SpaceTable } from './AdminTables';
import { Button } from '../../ui/Button';
import { RackSpaceDialog } from './RackSpaceDialog';

type AdminDialog = 'site' | 'room' | 'rack' | { space: RackSpaceDto | null };

/** Lab setup: rooms, racks and who owns rack space. */
export function AdminPage() {
  const { caps } = useLab();
  const space = useRackSpace();
  const rooms = useAllRooms();
  const racks = useRacks();
  const dialog = useDialog<AdminDialog>();
  const open = dialog.open;
  const btn = (d: AdminDialog, label: string, primary?: boolean) => (
    <Button primary={primary} onClick={() => dialog.show(d)}>
      {label}
    </Button>
  );
  return (
    <PageQuery title="lab setup" queries={[space, rooms, racks]}>
      {() => (
        <>
          <WorkHead eyebrow="Lab setup" title="Admin">
            {caps.create.site && btn('site', '+ Site')}
            {caps.create.roomTypes.length > 0 && btn('room', '+ Room')}
            {caps.create.rack && btn('rack', '+ Rack')}
            {caps.create.rackSpace && btn({ space: null }, '+ Rack space', true)}
          </WorkHead>
          <p className="hint">The only screen that shows which project owns rack space.</p>
          <h2 className="sub">Rack space</h2>
          <SpaceTable spaces={space.data ?? []} racks={racks.data ?? []} onEdit={(s) => dialog.show({ space: s })} />
          <h2 className="sub">Rooms</h2>
          <RoomTable rooms={rooms.data ?? []} />
          <h2 className="sub">Racks</h2>
          <RackTable racks={racks.data ?? []} rooms={rooms.data ?? []} />
          {open === 'site' && <SiteDialog onClose={dialog.close} />}
          {open === 'room' && <RoomDialog onClose={dialog.close} />}
          {open === 'rack' && <RackDialog onClose={dialog.close} />}
          {typeof open === 'object' && open !== null && (
            <RackSpaceDialog
              space={open.space}
              racks={racks.data ?? []}
              rooms={rooms.data ?? []}
              onClose={dialog.close}
            />
          )}
        </>
      )}
    </PageQuery>
  );
}

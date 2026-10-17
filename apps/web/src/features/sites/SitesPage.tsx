import { type Site } from '@simbox/contracts';
import { useSearchParams } from 'react-router';
import { toApiError } from '../../api/api-error';
import { useRoomView, useSiteRooms } from '../../api/rooms.queries';
import { useLab } from '../../capabilities/LabContext';
import { roomHoldsRacks } from '../../object-kinds/kinds';
import { ErrorPanel } from '../../ui/ErrorPanel';
import { Loading } from '../../ui/Loading';
import { RefreshFailedNotice } from '../../ui/RefreshFailedNotice';
import { CarryTray } from '../carry/CarryTray';
import { parseFace, type ViewFace } from '../racks/FaceSeg';
import { RackDnd } from '../racks/RackDnd';
import { RackZoneSkeleton } from '../racks/RackZoneSkeleton';
import { pickRoom } from '../rooms/defaultRoom';
import { RoomChips } from '../rooms/RoomChips';
import { RoomSection } from './RoomSection';
import { SiteHead } from './SiteHead';

/** Sites & racks. Site, room and face live in the URL, so a view can be shared and Back works. */
export function SitesPage() {
  const { ref } = useLab();
  const [params, setParams] = useSearchParams();
  const site = ref.sites.find((s) => s.id === params.get('site')) ?? ref.sites[0];
  const go = (next: Record<string, string>) => setParams(next);

  if (!site) {
    return (
      <>
        <SiteHead onSite={(id) => go({ site: id })} />
        <p className="hint">No sites yet.</p>
      </>
    );
  }
  return (
    <SiteView
      site={site}
      roomParam={params.get('room')}
      face={parseFace(params.get('face'))}
      onSite={(id) => go({ site: id })}
      onRoom={(id) => go({ site: site.id, room: id })}
      onFace={(f, roomId) => go({ site: site.id, ...(roomId ? { room: roomId } : {}), face: f })}
    />
  );
}

function SiteView({
  site,
  roomParam,
  face,
  onSite,
  onRoom,
  onFace,
}: {
  site: Site;
  roomParam: string | null;
  face: ViewFace;
  onSite: (id: string) => void;
  onRoom: (id: string) => void;
  onFace: (f: ViewFace, roomId?: string) => void;
}) {
  const rooms = useSiteRooms(site.id);
  const room = rooms.data ? pickRoom(rooms.data, roomParam) : undefined;
  const view = useRoomView(room?.id);
  const failed = (rooms.isError && !rooms.data && rooms.error) || (view.isError && !view.data && view.error);
  if (failed) {
    const retry = () => {
      if (rooms.isError) void rooms.refetch();
      if (view.isError) void view.refetch();
    };
    return <ErrorPanel title="this site" error={toApiError(failed)} onRetry={retry} />;
  }
  const v = view.data && view.data.room.id === room?.id ? view.data : undefined;
  return (
    <RackDnd racks={v?.racks ?? []} face={face}>
      <SiteHead site={site} onSite={onSite} />
      <RefreshFailedNotice queries={[rooms, view]} />
      <CarryTray roomHasRacks={!!room && roomHoldsRacks(room.roomType)} roomId={room?.id} />
      {rooms.data ? (
        <RoomChips rooms={rooms.data} current={room?.id} onPick={onRoom} />
      ) : (
        <Loading label="Loading the rooms…" lines={1} />
      )}
      {room && (v ? <RoomSection view={v} face={face} onFace={(f) => onFace(f, room.id)} /> : <RackZoneSkeleton />)}
    </RackDnd>
  );
}

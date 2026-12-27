import { type Site } from '@simbox/contracts';
import { useSearchParams } from 'react-router';
import { toApiError } from '../../api/api-error';
import { useRoomView, useSiteRooms } from '../../api/rooms.queries';
import { useLab } from '../../lab/LabContext';
import { ErrorPanel } from '../../ui/ErrorPanel';
import { Loading } from '../../ui/Loading';
import { firstLoadFailure } from '../../ui/queryStatus';
import { RefreshFailedNotice } from '../../ui/RefreshFailedNotice';
import { keepOpenItem } from '../drawer/itemParam';
import { parseFace, type ViewFace } from '../racks/FaceSeg';
import { RackZoneSkeleton } from '../racks/RackZoneSkeleton';
import { pickRoom } from './pickRoom';
import { RoomChips } from './RoomChips';
import { RoomSection } from './RoomSection';
import { SiteHead } from './SiteHead';

/** Site, room and face live in the address, so a view can be shared and Back works. */
export function SitesPage() {
  const { ref } = useLab();
  const [params, setParams] = useSearchParams();
  const site = ref.sites.find((s) => s.id === params.get('site')) ?? ref.sites[0];
  const go = (next: Record<string, string>) => setParams((previous) => keepOpenItem(next, previous));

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
      onFace={(face, roomId) => go({ site: site.id, room: roomId, face })}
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
  onFace: (face: ViewFace, roomId: string) => void;
}) {
  const rooms = useSiteRooms(site.id);
  const room = rooms.data ? pickRoom(rooms.data, roomParam) : undefined;
  const view = useRoomView(room?.id);
  const failed = firstLoadFailure([rooms, view]);
  if (failed) {
    const retry = () => [rooms, view].filter((q) => q.isError).forEach((q) => void q.refetch());
    return <ErrorPanel title="this site" error={toApiError(failed.error)} onRetry={retry} />;
  }
  // Keeps the skeleton up while switching rooms, instead of the previous room's racks.
  const roomView = view.data?.room.id === room?.id ? view.data : undefined;
  return (
    <>
      <SiteHead site={site} onSite={onSite} />
      <RefreshFailedNotice queries={[rooms, view]} />
      {rooms.data ? (
        <RoomChips rooms={rooms.data} current={room?.id} onPick={onRoom} />
      ) : (
        <Loading label="Loading the rooms…" lines={1} />
      )}
      {room &&
        (roomView ? (
          <RoomSection view={roomView} face={face} onFace={(f) => onFace(f, room.id)} />
        ) : (
          <RackZoneSkeleton />
        ))}
    </>
  );
}

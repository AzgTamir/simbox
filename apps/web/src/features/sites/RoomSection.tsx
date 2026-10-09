import { RoomType, type RoomViewDto } from '@simbox/contracts';
import { roomHoldsRacks } from '../../object-kinds/kinds';
import { OfficeSection } from '../office/OfficeSection';
import { type ViewFace } from '../racks/FaceSeg';
import { RackZone } from '../racks/RackZone';
import { RoomBadge } from '../rooms/RoomBadge';
import { RoomTools } from './RoomTools';

/** One room: racks for DC and storage rooms, office switches for office and storage rooms. */
export function RoomSection({
  view,
  face,
  onFace,
}: {
  view: RoomViewDto;
  face: ViewFace;
  onFace: (f: ViewFace) => void;
}) {
  const type = view.room.roomType;
  return (
    <>
      <div className="room-bar">
        <div className="room-title">
          <h2>{view.room.name}</h2>
          <RoomBadge type={type} />
        </div>
        <RoomTools view={view} face={face} onFace={onFace} />
      </div>
      {roomHoldsRacks(type) && <RackZone racks={view.racks} face={face} />}
      {type !== RoomType.Dc && <OfficeSection view={view} />}
    </>
  );
}

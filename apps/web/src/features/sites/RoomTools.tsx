import { type RoomViewDto } from '@simbox/contracts';
import { roomHoldsRacks } from '../../object-kinds/kinds';
import { Tools } from '../../ui/layout';
import { FaceSeg, type ViewFace } from '../racks/FaceSeg';

/** The room bar: which face of the racks to show. */
export function RoomTools({
  view,
  face,
  onFace,
}: {
  view: RoomViewDto;
  face: ViewFace;
  onFace: (f: ViewFace) => void;
}) {
  if (!roomHoldsRacks(view.room.roomType)) return null;
  return (
    <Tools>
      <FaceSeg value={face} onChange={onFace} />
    </Tools>
  );
}

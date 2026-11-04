import { FaceSeg, type ViewFace } from '../racks/FaceSeg';
import { Tools } from '../../ui/layout';

/** The room bar: which face of the racks to show. */
export function RoomTools({ face, onFace }: { face: ViewFace; onFace: (f: ViewFace) => void }) {
  return (
    <Tools>
      <FaceSeg value={face} onChange={onFace} />
    </Tools>
  );
}

import { type RoomType } from '@simbox/contracts';
import { roomTypeLabel } from '../../object-kinds/kinds';

export function RoomBadge({ type }: { type: RoomType }) {
  return <span className={`badge rt-${type}`}>{roomTypeLabel[type] ?? type}</span>;
}

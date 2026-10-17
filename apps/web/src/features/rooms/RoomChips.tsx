import { type RoomDto } from '@simbox/contracts';
import { Button } from '../../ui/Button';
import { Tools } from '../../ui/layout';
import { RoomBadge } from './RoomBadge';

export function RoomChips({
  rooms,
  current,
  onPick,
}: {
  rooms: RoomDto[];
  current?: string;
  onPick: (id: string) => void;
}) {
  if (!rooms.length) return <p className="hint">No rooms in this site yet.</p>;
  return (
    <Tools role="group" aria-label="Rooms">
      {rooms.map((r) => (
        <Button
          key={r.id}
          aria-pressed={r.id === current}
          onClick={() => onPick(r.id)}
          sx={{
            gap: 1,
            fontWeight: 600,
            ...(r.id === current && { borderColor: 'primary.main', boxShadow: 'inset 0 0 0 1px currentColor' }),
          }}
        >
          {r.name}
          <RoomBadge type={r.roomType} />
        </Button>
      ))}
    </Tools>
  );
}

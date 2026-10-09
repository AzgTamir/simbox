import { type RoomDto } from '@simbox/contracts';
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
    <div className="room-chips" role="group" aria-label="Rooms">
      {rooms.map((r) => (
        <button
          key={r.id}
          className={r.id === current ? 'room-chip on' : 'room-chip'}
          type="button"
          aria-pressed={r.id === current}
          onClick={() => onPick(r.id)}
        >
          <span className="room-name">{r.name}</span>
          <RoomBadge type={r.roomType} />
        </button>
      ))}
    </div>
  );
}

import { Stack } from '@mui/material';
import { RoomType, type RoomViewDto } from '@simbox/contracts';
import { OfficeSwitchCard } from './OfficeSwitchCard';

/** Office switches in an office room, or stored in a storage room. */
export function OfficeSection({ view }: { view: RoomViewDto }) {
  const list = view.officeSwitches;
  const storage = view.room.roomType === RoomType.Storage;
  if (storage && !list.length) return null;
  return (
    <>
      {storage ? (
        <h3 className="sub">Office switches stored here</h3>
      ) : (
        <p className="hint">Office devices hang off an office switch. Office switches never go in a rack.</p>
      )}
      {list.length ? (
        <Stack gap="14px">
          {list.map((c) => (
            <OfficeSwitchCard key={c.switch.id} card={c} roomId={view.room.id} />
          ))}
        </Stack>
      ) : (
        <p className="hint">No office switches in this room yet.</p>
      )}
    </>
  );
}

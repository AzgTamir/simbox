import { type ItemDetailDto } from '@simbox/contracts';
import { useDialog } from '../../ui/useDialog';
import { DisconnectAllDialog } from './DisconnectAllDialog';
import { OfficeMoveDialog } from './OfficeMoveDialog';

export interface OfficeSwitchRef {
  id: string;
  name: string;
  roomId: string | null;
}

/** Office switches live in rooms, not racks: they move between rooms instead. */
export function OfficeActions({ detail, connected }: { detail: ItemDetailDto; connected: number }) {
  const dialog = useDialog<'move' | 'disconnect'>();
  const sw: OfficeSwitchRef = { id: detail.item.id, name: detail.item.name, roomId: detail.placement.room?.id ?? null };
  return (
    <>
      <OfficeButtons
        connected={connected}
        onMove={() => dialog.show('move')}
        onDisconnect={() => dialog.show('disconnect')}
      />
      {dialog.open === 'move' && <OfficeMoveDialog sw={sw} connected={connected} onClose={dialog.close} />}
      {dialog.open === 'disconnect' && <DisconnectAllDialog sw={sw} connected={connected} onClose={dialog.close} />}
    </>
  );
}

export function OfficeButtons({
  connected,
  onMove,
  onDisconnect,
  short,
}: {
  connected: number;
  onMove: () => void;
  onDisconnect: () => void;
  /** The room card says "Disconnect all"; the drawer spells it out. */
  short?: boolean;
}) {
  return (
    <>
      <button className="btn sm" type="button" onClick={onMove}>
        Move to room…
      </button>
      {connected > 0 && (
        <button className="btn sm danger" type="button" onClick={onDisconnect}>
          {short ? 'Disconnect all' : 'Disconnect all devices'}
        </button>
      )}
    </>
  );
}

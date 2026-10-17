import { useDraggable } from '@dnd-kit/core';
import { useState } from 'react';
import { Icon } from '../../ui/icons';
import { MoveDialog } from '../racks/MoveDialog';
import { useRackDnd } from '../racks/RackDnd';
import { type DraggedSubjectPayload } from '../racks/useRackDrag';
import { useCarry } from './CarryProvider';
import { Button } from '../../ui/Button';
import { Tools } from '../../ui/layout';

/** "Putting a device in a rack": the device waits here until you drag it into a rack. */
export function CarryTray({ roomHasRacks, roomId }: { roomHasRacks: boolean; roomId?: string }) {
  const carry = useCarry();
  const s = carry.subject;
  const [typing, setTyping] = useState(false);
  const { draggingId } = useRackDnd();
  const data: DraggedSubjectPayload | undefined = s ? { subject: s } : undefined;
  const { setNodeRef, listeners, attributes } = useDraggable({ id: `carry:${s?.id ?? 'none'}`, data, disabled: !s });
  if (!s) return null;
  return (
    <div className="carry" role="region" aria-label="Putting a device in a rack">
      <span className="eyebrow">Putting in a rack</span>
      <div
        ref={setNodeRef}
        {...attributes}
        {...listeners}
        className={draggingId === s.id ? 'carry-item dragging' : 'carry-item'}
        data-drag={s.id}
        role="button"
        tabIndex={0}
        title="Drag into a rack"
        onKeyDown={(e) => {
          if (e.key === 'Enter') setTyping(true);
        }}
      >
        <Icon name="grip" />
        <span className="mono">{s.name}</span> <span className="muted">{s.h}U</span>
      </div>
      <span className="hint">
        {roomHasRacks ? 'Drag it into a rack below.' : 'Pick a DC or storage room to see its racks.'}
      </span>
      <Tools component="span" sx={{ ml: 'auto' }}>
        <Button small onClick={() => setTyping(true)}>
          Type a position…
        </Button>
        <Button small onClick={carry.cancel}>
          Cancel
        </Button>
      </Tools>
      {typing && <MoveDialog subject={s} onClose={() => setTyping(false)} preferRoomId={roomId} />}
    </div>
  );
}

import { type Announcements, DndContext } from '@dnd-kit/core';
import { type RackFace, type RackViewDto } from '@simbox/contracts';
import { type ReactNode, useMemo } from 'react';
import { createContextWithRequiredProvider } from '../../ui/createContextWithRequiredProvider';
import { type DraggedSubjectPayload, type DragPreview, type DragStatusMessage, useRackDrag } from './useRackDrag';

interface RackDndState {
  preview: DragPreview | null;
  status: DragStatusMessage;
  draggingId: string | null;
  wasDragJustEnded: () => boolean;
}

const [RackDndContext, useRackDnd] = createContextWithRequiredProvider<RackDndState>('useRackDnd', 'RackDnd');

export { useRackDnd };

const nameOf = (data: unknown): string => (data as DraggedSubjectPayload | undefined)?.subject.name ?? 'the item';

const announcements: Announcements = {
  onDragStart: ({ active }) => `Picked up ${nameOf(active.data.current)}.`,
  onDragOver: () => undefined,
  onDragEnd: ({ active }) => `Dropped ${nameOf(active.data.current)}.`,
  onDragCancel: ({ active }) => `Stopped moving ${nameOf(active.data.current)}.`,
};

const instructions = {
  draggable: 'Drag with a mouse or finger. With the keyboard, open the item and choose Move.',
};

/** Racks and the tray share one drag area: anything can be dropped on any rack of this room. */
export function RackDnd({ racks, face, children }: { racks: RackViewDto[]; face: RackFace; children: ReactNode }) {
  const drag = useRackDrag(racks, face);
  const { preview, status, draggingId, wasDragJustEnded } = drag;
  const state = useMemo(
    () => ({ preview, status, draggingId, wasDragJustEnded }),
    [preview, status, draggingId, wasDragJustEnded],
  );
  return (
    <DndContext
      sensors={drag.sensors}
      autoScroll={false}
      onDragStart={drag.onDragStart}
      onDragEnd={drag.onDragEnd}
      onDragCancel={drag.onDragCancel}
      accessibility={{ announcements, screenReaderInstructions: instructions }}
    >
      <RackDndContext value={state}>{children}</RackDndContext>
    </DndContext>
  );
}

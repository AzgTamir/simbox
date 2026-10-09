import { type Announcements, DndContext } from '@dnd-kit/core';
import { type RackFace, type RackViewDto } from '@simbox/contracts';
import { createContext, type ReactNode, useContext, useMemo } from 'react';
import { type DragData, type DragPreview, type DragStatus, useRackDrag } from './useRackDrag';

interface RackDndState {
  preview: DragPreview | null;
  status: DragStatus;
  draggingId: string | null;
  justDragged: () => boolean;
}

const RackDndContext = createContext<RackDndState | null>(null);

const nameOf = (data: unknown): string => (data as DragData | undefined)?.subject.name ?? 'the item';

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
  const { preview, status, draggingId, justDragged } = drag;
  const state = useMemo(
    () => ({ preview, status, draggingId, justDragged }),
    [preview, status, draggingId, justDragged],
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
      <RackDndContext.Provider value={state}>{children}</RackDndContext.Provider>
    </DndContext>
  );
}

export function useRackDnd(): RackDndState {
  const ctx = useContext(RackDndContext);
  if (!ctx) throw new Error('useRackDnd needs <RackDnd>');
  return ctx;
}

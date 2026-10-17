import { type DragStartEvent } from '@dnd-kit/core';
import { type RackViewDto } from '@simbox/contracts';
import { useCallback, useEffect, useRef } from 'react';
import { useLatestRef } from '../../ui/useLatestRef';
import { type DraggedSubjectPayload } from './dragStatusMessage';
import { grabUnit, lowUnitAt } from './dropTarget';
import { type PlaceSubject } from './subject';

/** The rack and U under the pointer. */
export interface Hover {
  rackId: string;
  rackName: string;
  lowU: number;
  h: number;
}

interface TrackedDrag {
  subject: PlaceSubject;
  grabU: number;
  /** "rack:U" of the last hover, so only a change is reported. */
  key: string | null;
  hover: Hover | null;
}

const CLICK_GRACE_MS = 250;

/**
 * The pointer tracking of one drag: the pointer is read straight from the page (scroll-proof), the rack under it
 * from the DOM, and the U from the rack's measured height. It knows nothing about rules or what is shown:
 * it only reports where the item would land (`onHover`) and hands back the dragged item and last hover when tracking stops.
 */
export function useDragPointerTracking(
  racks: RackViewDto[],
  onHover: (subject: PlaceSubject, hover: Hover | null) => void,
) {
  const trackedDrag = useRef<TrackedDrag | null>(null);
  const lastDragEndedAt = useRef(0);
  const racksRef = useLatestRef(racks);
  const onHoverRef = useLatestRef(onHover);

  const track = useCallback(
    (x: number, y: number) => {
      const s = trackedDrag.current;
      if (!s) return;
      const body = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-drop-rack]') ?? null;
      const view = body ? racksRef.current.find((r) => r.rack.id === body.dataset.dropRack) : undefined;
      if (!body || !view) {
        if (s.key !== null) {
          s.key = null;
          s.hover = null;
          onHoverRef.current(s.subject, null);
        }
        return;
      }
      const rect = body.getBoundingClientRect();
      const lowU = lowUnitAt({
        pointerY: y,
        bodyTop: rect.top,
        bodyHeight: rect.height,
        rackHeight: view.rack.uHeight,
        grabU: s.grabU,
        h: s.subject.h,
      });
      const key = `${view.rack.id}:${lowU}`;
      if (key === s.key) return;
      s.key = key;
      s.hover = { rackId: view.rack.id, rackName: view.rack.name, lowU, h: s.subject.h };
      onHoverRef.current(s.subject, s.hover);
    },
    [racksRef, onHoverRef],
  );

  const onPointerMove = useCallback((e: PointerEvent) => track(e.clientX, e.clientY), [track]);

  useEffect(() => () => window.removeEventListener('pointermove', onPointerMove, true), [onPointerMove]);

  /** Start listening. Returns the item being dragged, or null when the drag carries none. */
  const startTracking = useCallback(
    (e: DragStartEvent): PlaceSubject | null => {
      const data = e.active.data.current as DraggedSubjectPayload | undefined;
      if (!data) return null;
      const pointer = e.activatorEvent as PointerEvent;
      const source = (pointer.target as Element | null)?.closest('[data-drag]');
      const box = source?.getBoundingClientRect();
      const { subject } = data;
      const grabU =
        subject.from && box && subject.h > 0
          ? grabUnit(pointer.clientY, box.top, (box.height + 2) / subject.h, subject.h)
          : 0;
      trackedDrag.current = { subject, grabU, key: null, hover: null };
      window.addEventListener('pointermove', onPointerMove, true);
      track(pointer.clientX, pointer.clientY);
      return subject;
    },
    [onPointerMove, track],
  );

  /** Stop listening. Returns what the drag was and where it ended, or null if none was running. */
  const stopTracking = useCallback((): { subject: PlaceSubject; hover: Hover | null } | null => {
    window.removeEventListener('pointermove', onPointerMove, true);
    const s = trackedDrag.current;
    trackedDrag.current = null;
    lastDragEndedAt.current = Date.now();
    return s ? { subject: s.subject, hover: s.hover } : null;
  }, [onPointerMove]);

  /** A drag ends with a click on whatever is under the pointer; that click shouldn't open the drawer. */
  const wasDragJustEnded = useCallback(() => Date.now() - lastDragEndedAt.current < CLICK_GRACE_MS, []);

  return { startTracking, stopTracking, wasDragJustEnded };
}

import { type DragEndEvent, type DragStartEvent, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { rangeLabel, type RackFace, type RackViewDto } from '@simbox/contracts';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useToast } from '../../ui/toasts/ToastProvider';
import { grabUnit, lowUnitAt } from './dropTarget';
import { type Hint, placementHint } from './placementHints';
import { type PlaceSubject } from './subject';
import { usePlaceItem } from './usePlaceItem';

export const DRAG_IDLE = 'Drag a device to move it. U1 is at the bottom. Hatched U belong to a project.';

export interface DragPreview {
  rackId: string;
  rackName: string;
  lowU: number;
  h: number;
  hint: Hint;
}

export interface DragStatus {
  text: string;
  tone: 'ok' | 'bad' | null;
}

interface Session {
  subject: PlaceSubject;
  grabU: number;
  key: string | null;
  last: DragPreview | null;
}

/** Data each draggable carries. */
export interface DragData {
  subject: PlaceSubject;
}

const CLICK_GRACE_MS = 250;

function statusFor(s: PlaceSubject, p: DragPreview | null): DragStatus {
  if (!p) return { text: `Moving ${s.name}. Drop it on a rack.`, tone: 'ok' };
  if (p.hint.ok) return { text: `${p.rackName} ${rangeLabel(p.lowU, p.h)}: drop to place it here.`, tone: 'ok' };
  if (p.hint.same) return { text: `${s.name} is here now.`, tone: 'ok' };
  return { text: p.hint.reason, tone: 'bad' };
}

/**
 * Drag items between U and racks. The pointer is read straight from the page (scroll-proof), the rack under it
 * from the DOM, and the U from the rack's measured height. Nothing moves until the API says yes.
 */
export function useRackDrag(racks: RackViewDto[], face: RackFace) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
  const [preview, setPreview] = useState<DragPreview | null>(null);
  const [status, setStatus] = useState<DragStatus>({ text: DRAG_IDLE, tone: null });
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const session = useRef<Session | null>(null);
  const lastEnd = useRef(0);
  const racksRef = useRef(racks);
  const faceRef = useRef(face);
  racksRef.current = racks;
  faceRef.current = face;
  const place = usePlaceItem();
  const toast = useToast();

  const track = useCallback((x: number, y: number) => {
    const s = session.current;
    if (!s) return;
    const body = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-drop-rack]') ?? null;
    const view = body ? racksRef.current.find((r) => r.rack.id === body.dataset.dropRack) : undefined;
    if (!body || !view) {
      if (s.key !== null) {
        s.key = null;
        s.last = null;
        setPreview(null);
        setStatus(statusFor(s.subject, null));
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
    const fromRack = s.subject.from
      ? (racksRef.current.find((r) => r.rack.id === s.subject.from?.rackId) ?? null)
      : null;
    const hint = placementHint(s.subject, { rack: view, lowU, face: faceRef.current }, fromRack);
    const p = { rackId: view.rack.id, rackName: view.rack.name, lowU, h: s.subject.h, hint };
    s.last = p;
    setPreview(p);
    setStatus(statusFor(s.subject, p));
  }, []);

  const onPointerMove = useCallback((e: PointerEvent) => track(e.clientX, e.clientY), [track]);

  const finish = useCallback(() => {
    window.removeEventListener('pointermove', onPointerMove, true);
    session.current = null;
    lastEnd.current = Date.now();
    setPreview(null);
    setDraggingId(null);
    setStatus({ text: DRAG_IDLE, tone: null });
  }, [onPointerMove]);

  useEffect(() => () => window.removeEventListener('pointermove', onPointerMove, true), [onPointerMove]);

  const onDragStart = useCallback(
    (e: DragStartEvent) => {
      const data = e.active.data.current as DragData | undefined;
      if (!data) return;
      const pointer = e.activatorEvent as PointerEvent;
      const source = (pointer.target as Element | null)?.closest('[data-drag]');
      const box = source?.getBoundingClientRect();
      const { subject } = data;
      const grabU =
        subject.from && box && subject.h > 0
          ? grabUnit(pointer.clientY, box.top, (box.height + 2) / subject.h, subject.h)
          : 0;
      session.current = { subject, grabU, key: null, last: null };
      setDraggingId(subject.id);
      setStatus(statusFor(subject, null));
      window.addEventListener('pointermove', onPointerMove, true);
      track(pointer.clientX, pointer.clientY);
    },
    [onPointerMove, track],
  );

  const onDragEnd = useCallback(
    (_e: DragEndEvent) => {
      const s = session.current;
      finish();
      const p = s?.last;
      if (!s || !p) return;
      if (p.hint.ok)
        void place(s.subject, { rackId: p.rackId, rackName: p.rackName, uPosition: p.lowU, face: faceRef.current });
      else if (!p.hint.same) toast.show(p.hint.reason, { bad: true });
    },
    [finish, place, toast],
  );

  /** A drag ends with a click on whatever is under the pointer; that click shouldn't open the drawer. */
  const justDragged = useCallback(() => Date.now() - lastEnd.current < CLICK_GRACE_MS, []);

  return { sensors, preview, status, draggingId, onDragStart, onDragEnd, onDragCancel: finish, justDragged };
}

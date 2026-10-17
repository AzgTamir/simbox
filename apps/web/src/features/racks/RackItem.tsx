import { useDraggable } from '@dnd-kit/core';
import { rangeLabel, RackFace, type RackViewItem } from '@simbox/contracts';
import { type CSSProperties, type KeyboardEvent } from 'react';
import { kindClass } from '../../object-kinds/kinds';
import { restrictedText } from '../../ui/format';
import { useDrawer } from '../drawer/DrawerProvider';
import { itemStyle } from './rackGeometry';
import { useRackDnd } from './RackDnd';
import { subjectFromRackItem } from './subject';
import { type DraggedSubjectPayload } from './useRackDrag';

/** One item in a rack: its name only. Model, ports and the rest open on click. */
export function RackItem({ entry, rackHeight, face }: { entry: RackViewItem; rackHeight: number; face: RackFace }) {
  const e = entry.elevation;
  if (e.face === RackFace.Side || e.uPosition === null) return null;
  const onFace = e.face === face;
  if (!onFace && !entry.isFullDepth) return null;
  const style = itemStyle(rackHeight, e.uPosition, e.uHeight);
  const where = `${rangeLabel(e.uPosition, e.uHeight)} ${e.face}`;

  if (entry.item.access === 'restricted') {
    const who = restrictedText(entry.item.data);
    const tall = e.uHeight >= 2;
    return (
      <div className={`item restricted${tall ? ' tall' : ''}`} style={style} title={`Restricted. ${who}`}>
        <span className="lbl">Restricted</span>
        {tall && <span className="item-sub">{who}</span>}
      </div>
    );
  }
  const { name, kind } = entry.item.data;
  if (!onFace) {
    return (
      <div className={`item ${kindClass(kind)} back`} style={style} title={`${name} · ${where}, full depth`}>
        <span className="lbl">{name}</span>
      </div>
    );
  }
  return (
    <DraggableItem
      entry={entry}
      style={style}
      title={`${name} · ${where}${entry.canMove ? ' · drag to move' : ' · view only'}`}
    />
  );
}

function DraggableItem({ entry, style, title }: { entry: RackViewItem; style: CSSProperties; title: string }) {
  const { open } = useDrawer();
  const { draggingId, wasDragJustEnded } = useRackDnd();
  const subject = subjectFromRackItem(entry);
  const data: DraggedSubjectPayload | undefined = subject ? { subject } : undefined;
  const { setNodeRef, listeners, attributes } = useDraggable({
    id: `rack-item:${entry.elevation.id}`,
    data,
    disabled: !entry.canMove || !subject,
  });
  if (!subject) return null;
  const openIt = () => {
    if (!wasDragJustEnded()) open(subject.kind, subject.id, subject.name);
  };
  const onKeyDown = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      openIt();
    }
  };
  const cls = ['item', kindClass(subject.kind), entry.canMove && 'can-drag', draggingId === subject.id && 'dragging']
    .filter(Boolean)
    .join(' ');
  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={cls}
      style={style}
      role="button"
      tabIndex={0}
      data-drag={subject.id}
      title={title}
      onClick={openIt}
      onKeyDown={onKeyDown}
    >
      <span className={entry.connectionCount ? 'led on' : 'led'} />
      <span className="lbl">{subject.name}</span>
    </div>
  );
}

import { type ItemSummary, type RackFace, type RackViewItem, rangeLabel } from '@simbox/contracts';
import { type CSSProperties, type KeyboardEvent } from 'react';
import { kindClass } from '../../object-kinds/kinds';
import { cx } from '../../ui/cx';
import { restrictedText } from '../../ui/format';
import { useOpenItem } from '../drawer/useOpenItem';
import { itemStyle, showsOnFace } from './rackGeometry';

/** One item in a rack, by name only; the rest opens on click. Full-depth items show greyed from the other face. */
export function RackItem({ entry, rackHeight, face }: { entry: RackViewItem; rackHeight: number; face: RackFace }) {
  const e = entry.elevation;
  if (!showsOnFace(entry, face) || e.uPosition === null) return null;
  const style = itemStyle(rackHeight, e.uPosition, e.uHeight);
  const where = `${rangeLabel(e.uPosition, e.uHeight)} ${e.face}`;

  if (entry.item.access === 'restricted') {
    const owner = restrictedText(entry.item.data);
    const tall = e.uHeight >= 2;
    return (
      <div className={cx('item restricted', tall && 'tall')} style={style} title={`Restricted. ${owner}`}>
        <span className="lbl">Restricted</span>
        {tall && <span className="item-sub">{owner}</span>}
      </div>
    );
  }
  const { name, kind } = entry.item.data;
  if (e.face !== face) {
    return (
      <div className={cx('item', kindClass(kind), 'back')} style={style} title={`${name} · ${where}, full depth`}>
        <span className="lbl">{name}</span>
      </div>
    );
  }
  return (
    <ClickableItem item={entry.item.data} lit={entry.connectionCount > 0} style={style} title={`${name} · ${where}`} />
  );
}

function ClickableItem({
  item,
  lit,
  style,
  title,
}: {
  item: ItemSummary;
  lit: boolean;
  style: CSSProperties;
  title: string;
}) {
  const { isOpen, open } = useOpenItem(item.kind, item.id, item.name);
  const onKeyDown = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      open();
    }
  };
  return (
    <div
      className={cx('item', kindClass(item.kind), isOpen && 'is-selected')}
      style={style}
      role="button"
      tabIndex={0}
      title={title}
      onClick={open}
      onKeyDown={onKeyDown}
    >
      <span className={cx('led', lit && 'on')} />
      <span className="lbl">{item.name}</span>
    </div>
  );
}

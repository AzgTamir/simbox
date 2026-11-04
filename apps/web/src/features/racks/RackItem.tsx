import { rangeLabel, RackFace, type RackViewItem } from '@simbox/contracts';
import { type CSSProperties, type KeyboardEvent } from 'react';
import { kindClass } from '../../object-kinds/kinds';
import { restrictedText } from '../../ui/format';
import { isOpenItem, useDrawer } from '../drawer/DrawerProvider';
import { itemStyle } from './rackGeometry';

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
  return <ClickableItem entry={entry} style={style} title={`${name} · ${where}`} />;
}

function ClickableItem({ entry, style, title }: { entry: RackViewItem; style: CSSProperties; title: string }) {
  const { open, current } = useDrawer();
  if (entry.item.access !== 'full') return null;
  const { kind, id, name } = entry.item.data;
  const openIt = () => open(kind, id, name);
  const onKeyDown = (ev: KeyboardEvent) => {
    if (ev.key === 'Enter' || ev.key === ' ') {
      ev.preventDefault();
      openIt();
    }
  };
  return (
    <div
      className={`item ${kindClass(kind)}${isOpenItem(current, kind, id) ? ' is-selected' : ''}`}
      style={style}
      role="button"
      tabIndex={0}
      title={title}
      onClick={openIt}
      onKeyDown={onKeyDown}
    >
      <span className={entry.connectionCount ? 'led on' : 'led'} />
      <span className="lbl">{name}</span>
    </div>
  );
}

import { type ItemSummary, type PortLayout, type Viewable } from '@simbox/contracts';
import { type CSSProperties } from 'react';
import { cx } from '../../ui/cx';
import { restrictedText } from '../../ui/format';
import { useOpenItem } from '../drawer/useOpenItem';
import { portGrid } from './portLayout';

export interface PlateSlot {
  n: number;
  label: string;
  sfp?: boolean;
  /** Undefined = free. */
  far?: Viewable<ItemSummary>;
  /** Words after the far end's name, e.g. its port. */
  farNote?: string;
}

export function Faceplate({ slots, layout, pdu }: { slots: PlateSlot[]; layout: PortLayout; pdu?: boolean }) {
  const grid = portGrid(layout, slots.length);
  return (
    <div className={cx('faceplate', pdu && 'k-pdu-plate')}>
      <div
        className="ports"
        style={{ gridTemplateRows: `repeat(${grid.rows}, 32px)`, gridTemplateColumns: `repeat(${grid.cols}, 32px)` }}
      >
        {slots.map((slot, i) => {
          const cell = grid.at(i);
          return <Slot key={slot.n} slot={slot} place={{ gridRow: cell.row, gridColumn: cell.col }} />;
        })}
      </div>
    </div>
  );
}

function Slot({ slot, place }: { slot: PlateSlot; place: CSSProperties }) {
  const className = cx('port', slot.sfp && 'sfp');
  if (!slot.far) {
    return (
      <span className={className} style={place} title={`${slot.label} · free`}>
        {slot.n}
      </span>
    );
  }
  if (slot.far.access === 'restricted') {
    return (
      <span
        className={cx(className, 'restricted')}
        style={place}
        title={`${slot.label} · Restricted · ${restrictedText(slot.far.data)}`}
      >
        {slot.n}
      </span>
    );
  }
  return <PluggedSlot slot={slot} far={slot.far.data} className={className} place={place} />;
}

function PluggedSlot({
  slot,
  far,
  className,
  place,
}: {
  slot: PlateSlot;
  far: ItemSummary;
  className: string;
  place: CSSProperties;
}) {
  const item = useOpenItem(far.kind, far.id, far.name);
  return (
    <button
      className={cx(className, 'on', item.isOpen && 'is-selected')}
      style={place}
      type="button"
      title={`${slot.label} → ${far.name}${slot.farNote ? ` ${slot.farNote}` : ''}`}
      onClick={item.open}
    >
      {slot.n}
    </button>
  );
}

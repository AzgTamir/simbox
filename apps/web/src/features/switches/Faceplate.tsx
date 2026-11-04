import { type ItemSummary, type PortLayout, type Viewable } from '@simbox/contracts';
import { isOpenItem, useDrawer } from '../drawer/DrawerProvider';
import { restrictedText } from '../../ui/format';
import { portGrid } from './portLayout';

export interface PlateSlot {
  n: number;
  /** "Port 3", "Outlet 7". */
  label: string;
  sfp?: boolean;
  /** Undefined = free. */
  far?: Viewable<ItemSummary>;
  /** Extra words after the far end's name, e.g. its port. */
  farNote?: string;
}

/** Ports or outlets laid out like the real panel, as the layout flag says. Plugged ones open the far end. */
export function Faceplate({ slots, layout, pdu }: { slots: PlateSlot[]; layout: PortLayout; pdu?: boolean }) {
  const { open, current } = useDrawer();
  const grid = portGrid(layout, slots.length);
  return (
    <div className={pdu ? 'faceplate k-pdu-plate' : 'faceplate'}>
      <div
        className="ports"
        style={{ gridTemplateRows: `repeat(${grid.rows}, 32px)`, gridTemplateColumns: `repeat(${grid.cols}, 32px)` }}
      >
        {slots.map((s, i) => {
          const cls = `port${s.sfp ? ' sfp' : ''}`;
          const cell = grid.at(i);
          const place = { gridRow: cell.row, gridColumn: cell.col };
          if (!s.far) {
            return (
              <span key={s.n} className={cls} style={place} title={`${s.label} · free`}>
                {s.n}
              </span>
            );
          }
          if (s.far.access === 'restricted') {
            return (
              <span
                key={s.n}
                className={`${cls} restricted`}
                style={place}
                title={`${s.label} · Restricted · ${restrictedText(s.far.data)}`}
              >
                {s.n}
              </span>
            );
          }
          const far = s.far.data;
          return (
            <button
              key={s.n}
              className={`${cls} on${isOpenItem(current, far.kind, far.id) ? ' is-selected' : ''}`}
              style={place}
              type="button"
              title={`${s.label} → ${far.name}${s.farNote ? ` ${s.farNote}` : ''}`}
              onClick={() => open(far.kind, far.id, far.name)}
            >
              {s.n}
            </button>
          );
        })}
      </div>
    </div>
  );
}

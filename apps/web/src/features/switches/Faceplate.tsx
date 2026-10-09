import { type ItemSummary, type Viewable } from '@simbox/contracts';
import { useDrawer } from '../drawer/DrawerProvider';
import { restrictedText } from '../../ui/format';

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

/** Ports or outlets laid out like the real panel: odd on top, even below. Plugged ones open the far end. */
export function Faceplate({ slots, pdu }: { slots: PlateSlot[]; pdu?: boolean }) {
  const { open } = useDrawer();
  return (
    <div className={pdu ? 'faceplate k-pdu-plate' : 'faceplate'}>
      <div className="ports">
        {slots.map((s) => {
          const cls = `port${s.sfp ? ' sfp' : ''}`;
          if (!s.far) {
            return (
              <span key={s.n} className={cls} title={`${s.label} · free`}>
                {s.n}
              </span>
            );
          }
          if (s.far.access === 'restricted') {
            return (
              <span
                key={s.n}
                className={`${cls} restricted`}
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
              className={`${cls} on`}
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

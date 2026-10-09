import { type WidgetDto } from '@simbox/contracts';
import { OpenLink } from '../../object-kinds/OpenLink';
import { placementLabel } from '../../object-kinds/kinds';

/** Which brand color a widget's bars use: space and outlets in color 2, ports in color 3. */
export const barTone = (key: string): string => (/space|outlet/i.test(key) ? 'c2' : /port/i.test(key) ? 'c3' : '');

/** Every widget has one shape, so a new widget is an API change only. */
export function Widget({ w }: { w: WidgetDto }) {
  const tone = barTone(w.key);
  const nothing = !w.big && !w.bars.length && !w.list.length;
  return (
    <section className="widget" aria-label={w.title}>
      <h3>{w.title}</h3>
      {w.hint && <p className="hint">{w.hint}</p>}
      {nothing ? (
        <p className="hint">{w.empty ?? 'Nothing to show yet.'}</p>
      ) : (
        <>
          {w.big && (
            <p className="big">
              {w.big.value}
              {w.big.unit && <small>{w.big.unit}</small>}
            </p>
          )}
          {w.bars.length > 0 && (
            <ul className="bars">
              {w.bars.map((b, i) => (
                <li key={`${b.label}:${i}`} className="bar-row">
                  <span className="lab" title={b.label}>
                    {b.label}
                  </span>
                  <div className="track">
                    <div
                      className={`fill ${tone}`}
                      style={{ width: `${Math.round(Math.min(1, Math.max(0, b.fraction)) * 100)}%` }}
                    />
                  </div>
                  <span className="val">{b.value}</span>
                </li>
              ))}
            </ul>
          )}
          {w.list.length > 0 && (
            <ul className="plain">
              {w.list.map((row) => (
                <li key={row.id}>
                  <OpenLink kind={row.kind} id={row.id} name={row.name} />{' '}
                  {row.placement ? (
                    <span className={`chip pl-${row.placement}`}>{placementLabel[row.placement]}</span>
                  ) : (
                    <span className="muted num">{row.note}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </>
      )}
    </section>
  );
}

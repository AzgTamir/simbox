import { type ReactNode } from 'react';

export interface MetaRow {
  label: string;
  value: ReactNode;
  wide?: boolean;
}

export function Meta({ rows }: { rows: MetaRow[] }) {
  return (
    <dl className="meta">
      {rows.map((r, i) => (
        <div key={`${i}:${r.label}`} className={r.wide ? 'wide' : undefined}>
          <dt>{r.label}</dt>
          <dd>{r.value}</dd>
        </div>
      ))}
    </dl>
  );
}

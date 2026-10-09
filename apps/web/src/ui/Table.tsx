import { type ReactNode } from 'react';

/** A plain data table. `empty` fills one row when there are no rows. */
export function Table({ heads, children, empty }: { heads: ReactNode[]; children?: ReactNode; empty?: string }) {
  const rows = Array.isArray(children) ? children.filter(Boolean) : children;
  const none = !rows || (Array.isArray(rows) && rows.length === 0);
  return (
    <div className="tbl-wrap">
      <table className="tbl">
        <thead>
          <tr>
            {heads.map((h, i) => (
              <th key={i}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {none && empty ? (
            <tr>
              <td colSpan={heads.length} className="muted">
                {empty}
              </td>
            </tr>
          ) : (
            rows
          )}
        </tbody>
      </table>
    </div>
  );
}

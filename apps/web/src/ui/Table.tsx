import { Table as MuiTable, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { type ReactNode } from 'react';

/** A plain data table. `empty` fills one row when there are no rows. Wide tables scroll sideways. */
export function Table({ heads, children, empty }: { heads: ReactNode[]; children?: ReactNode; empty?: string }) {
  const rows = Array.isArray(children) ? children.filter(Boolean) : children;
  const none = !rows || (Array.isArray(rows) && rows.length === 0);
  return (
    <TableContainer className="tbl-wrap">
      <MuiTable size="small">
        <TableHead>
          <TableRow>
            {heads.map((h, i) => (
              <TableCell key={i}>{h}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {none && empty ? (
            <TableRow>
              <TableCell colSpan={heads.length} className="muted">
                {empty}
              </TableCell>
            </TableRow>
          ) : (
            rows
          )}
        </TableBody>
      </MuiTable>
    </TableContainer>
  );
}

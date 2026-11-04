import { Table as MuiTable, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { type ReactNode } from 'react';

/**
 * A plain data table. `empty` fills one row when there are no rows. `centered` lists the columns whose heading is
 * centered (the caller centers that column's cells). Wide tables scroll sideways.
 */
export function Table({
  heads,
  children,
  empty,
  centered = [],
  compact,
}: {
  heads: ReactNode[];
  children?: ReactNode;
  empty?: string;
  centered?: number[];
  /** Less space between columns, for tables with many of them. */
  compact?: boolean;
}) {
  const rows = Array.isArray(children) ? children.filter(Boolean) : children;
  const none = !rows || (Array.isArray(rows) && rows.length === 0);
  return (
    <TableContainer className="tbl-wrap">
      <MuiTable size="small" sx={compact ? { '& th, & td': { px: '6px' } } : undefined}>
        <TableHead>
          <TableRow>
            {heads.map((h, i) => (
              <TableCell key={i} align={centered.includes(i) ? 'center' : undefined}>
                {h}
              </TableCell>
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

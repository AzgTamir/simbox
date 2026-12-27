import { Table as MuiTable, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import { Children, type ReactNode } from 'react';

/** A data table that scrolls sideways when wide. `empty` fills one row when there are no rows. */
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
  /** Columns whose heading is centered (the caller centers that column's cells). */
  centered?: number[];
  compact?: boolean;
}) {
  const hasRows = Children.toArray(children).length > 0;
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
          {!hasRows && empty ? (
            <TableRow>
              <TableCell colSpan={heads.length} className="muted">
                {empty}
              </TableCell>
            </TableRow>
          ) : (
            children
          )}
        </TableBody>
      </MuiTable>
    </TableContainer>
  );
}

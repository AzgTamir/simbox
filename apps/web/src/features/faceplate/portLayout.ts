import { type ItemDetailDto, PortLayout } from '@simbox/contracts';
import { ownEntry } from '../../ui/lookup';

interface PortGrid {
  rows: number;
  cols: number;
  /** The cell of the port at this position in the list (0 = first). */
  at: (index: number) => { row: number; col: number };
}

/** The panel for `count` ports. A new layout is a new case here and nothing else. */
export function portGrid(layout: PortLayout, count: number): PortGrid {
  const n = Math.max(count, 1);
  const half = Math.ceil(n / 2);
  const rows = n > 1 ? 2 : 1;
  switch (layout) {
    case PortLayout.Row:
      return { rows: 1, cols: n, at: (i) => ({ row: 1, col: i + 1 }) };
    case PortLayout.Column:
      return { rows: n, cols: 1, at: (i) => ({ row: i + 1, col: 1 }) };
    case PortLayout.Rows:
      return { rows, cols: half, at: (i) => ({ row: i < half ? 1 : 2, col: (i % half) + 1 }) };
    case PortLayout.OddEvenRows:
    default:
      return { rows, cols: half, at: (i) => ({ row: (i % 2) + 1, col: Math.floor(i / 2) + 1 }) };
  }
}

export function layoutOf(detail: ItemDetailDto): PortLayout {
  const own = 'portLayout' in detail.item ? detail.item.portLayout : null;
  return own ?? detail.hardwareModel?.portLayout ?? PortLayout.OddEvenRows;
}

const LAYOUT_LABELS: Record<PortLayout, string> = {
  [PortLayout.OddEvenRows]: 'Odd ports on top, even below',
  [PortLayout.Rows]: 'First half on top, the rest below',
  [PortLayout.Row]: 'One row, in order',
  [PortLayout.Column]: 'One column, in order',
};

/** How to read the panel. A layout this build doesn't know shows its raw name. */
export const layoutLabel = (layout: PortLayout): string => ownEntry(LAYOUT_LABELS, layout) ?? layout;

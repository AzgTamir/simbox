import { type ItemDetailDto, PortLayout } from '@simbox/contracts';

/** Where each port of a panel sits: row and column, counted from 1. */
export interface PortGrid {
  rows: number;
  cols: number;
  /** The cell of the port at this position in the list (0 = first). */
  at: (index: number) => { row: number; col: number };
}

/** Builds the panel for `count` ports from the layout flag. A new layout is a new case here and nothing else. */
export function portGrid(layout: PortLayout, count: number): PortGrid {
  const n = Math.max(count, 1);
  const half = Math.ceil(n / 2);
  switch (layout) {
    case PortLayout.Row:
      return { rows: 1, cols: n, at: (i) => ({ row: 1, col: i + 1 }) };
    case PortLayout.Column:
      return { rows: n, cols: 1, at: (i) => ({ row: i + 1, col: 1 }) };
    case PortLayout.Rows:
      return {
        rows: n > 1 ? 2 : 1,
        cols: half,
        at: (i) => ({ row: i < half ? 1 : 2, col: (i % half) + 1 }),
      };
    case PortLayout.OddEvenRows:
    default:
      return {
        rows: n > 1 ? 2 : 1,
        cols: half,
        at: (i) => ({ row: (i % 2) + 1, col: Math.floor(i / 2) + 1 }),
      };
  }
}

/** The layout an item's panel uses: the device's own, else its hardware model's, else odd / even rows. */
export function layoutOf(detail: ItemDetailDto): PortLayout {
  const own = 'portLayout' in detail.item ? detail.item.portLayout : null;
  return own ?? detail.hardwareModel?.portLayout ?? PortLayout.OddEvenRows;
}

const LAYOUT_NAMES: Record<PortLayout, string> = {
  [PortLayout.OddEvenRows]: 'Odd ports on top, even below',
  [PortLayout.Rows]: 'First half on top, the rest below',
  [PortLayout.Row]: 'One row, in order',
  [PortLayout.Column]: 'One column, in order',
};

/** One short line saying how to read the panel. */
export const layoutHint = (layout: PortLayout): string => LAYOUT_NAMES[layout] ?? LAYOUT_NAMES[PortLayout.OddEvenRows];

export const layoutLabel = (layout: PortLayout): string => LAYOUT_NAMES[layout] ?? layout;

import { PortLayout } from '@simbox/contracts';
import { portGrid } from './portLayout';

const cells = (layout: PortLayout, count: number) => {
  const g = portGrid(layout, count);
  return { rows: g.rows, cols: g.cols, at: Array.from({ length: count }, (_, i) => g.at(i)) };
};

describe('portGrid', () => {
  it('odd / even rows: odd ports on top, even below', () => {
    const g = cells(PortLayout.OddEvenRows, 6);
    expect([g.rows, g.cols]).toEqual([2, 3]);
    expect(g.at).toEqual([
      { row: 1, col: 1 },
      { row: 2, col: 1 },
      { row: 1, col: 2 },
      { row: 2, col: 2 },
      { row: 1, col: 3 },
      { row: 2, col: 3 },
    ]);
  });

  it('rows: the first half on top, the rest below', () => {
    const g = cells(PortLayout.Rows, 6);
    expect([g.rows, g.cols]).toEqual([2, 3]);
    expect(g.at.map((c) => `${c.row}.${c.col}`)).toEqual(['1.1', '1.2', '1.3', '2.1', '2.2', '2.3']);
  });

  it('row and column put everything in one line', () => {
    expect(cells(PortLayout.Row, 4)).toMatchObject({ rows: 1, cols: 4 });
    expect(cells(PortLayout.Column, 4)).toMatchObject({ rows: 4, cols: 1 });
    expect(cells(PortLayout.Column, 3).at.map((c) => c.row)).toEqual([1, 2, 3]);
  });

  it('an odd count leaves the last cell empty, and one port is one row', () => {
    expect(cells(PortLayout.OddEvenRows, 5)).toMatchObject({ rows: 2, cols: 3 });
    expect(cells(PortLayout.OddEvenRows, 1)).toMatchObject({ rows: 1, cols: 1 });
    expect(cells(PortLayout.Rows, 0)).toMatchObject({ rows: 1, cols: 1 });
  });
});

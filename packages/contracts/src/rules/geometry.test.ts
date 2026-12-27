import { rangeLabel, unitsOf } from './geometry';

describe('rack geometry', () => {
  it('labels one U and a range of U', () => {
    expect(rangeLabel(33, 1)).toBe('U33');
    expect(rangeLabel(32, 2)).toBe('U32–U33');
    expect(rangeLabel(1, 42)).toBe('U1–U42');
  });

  it('labels a 0U or broken height as the single U', () => {
    expect(rangeLabel(5, 0)).toBe('U5');
    expect(rangeLabel(5, -3)).toBe('U5');
  });

  it('lists every U an item covers, from the bottom up', () => {
    expect(unitsOf(10, 3)).toEqual([10, 11, 12]);
    expect(unitsOf(7, 1)).toEqual([7]);
  });

  it('lists no U for a 0U, negative or fractional-below-one height', () => {
    expect(unitsOf(10, 0)).toEqual([]);
    expect(unitsOf(10, -2)).toEqual([]);
    expect(unitsOf(10, 0.5)).toEqual([]);
  });
});

import { grabUnit, lowUnitAt } from './dropTarget';

describe('drop math', () => {
  const body = { bodyTop: 100, bodyHeight: 42 * 20, rackHeight: 42 };

  it('finds the U under the pointer (U1 at the bottom)', () => {
    // Middle of U38: 4 U from the top.
    expect(lowUnitAt({ ...body, pointerY: 100 + 4 * 20 + 10, grabU: 0, h: 1 })).toBe(38);
    // Bottom U.
    expect(lowUnitAt({ ...body, pointerY: 100 + 41 * 20 + 10, grabU: 0, h: 1 })).toBe(1);
  });

  it('keeps the grabbed U under the pointer', () => {
    // A 2U item grabbed by its top U, dropped with the pointer on U33: it covers U32–U33.
    expect(lowUnitAt({ ...body, pointerY: 100 + 9 * 20 + 10, grabU: 0, h: 2 })).toBe(32);
    // Grabbed by its bottom U: it covers U33–U34.
    expect(lowUnitAt({ ...body, pointerY: 100 + 9 * 20 + 10, grabU: 1, h: 2 })).toBe(33);
  });

  it('measures the U size, so any --u works', () => {
    expect(lowUnitAt({ bodyTop: 0, bodyHeight: 42 * 24, rackHeight: 42, pointerY: 4 * 24 + 1, grabU: 0, h: 1 })).toBe(
      38,
    );
  });

  it('works out which U was grabbed', () => {
    expect(grabUnit(103, 100, 20, 2)).toBe(0);
    expect(grabUnit(125, 100, 20, 2)).toBe(1);
    expect(grabUnit(500, 100, 20, 2)).toBe(1);
    expect(grabUnit(90, 100, 20, 2)).toBe(0);
  });
});

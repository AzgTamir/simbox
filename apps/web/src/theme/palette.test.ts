import { palette } from './palette';

describe('palette', () => {
  it('has exactly the three brand colors', () => {
    expect(Object.keys(palette)).toEqual(['color1', 'color2', 'color3']);
    Object.values(palette).forEach((c) => expect(c).toMatch(/^#[0-9a-f]{6}$/i));
  });
});

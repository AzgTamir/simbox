import { includesText, normalizeQuery } from './textMatch';

describe('text match', () => {
  it('matches case-insensitively, inside words', () => {
    expect(includesText('Laptop-SIM-01', 'sim')).toBe(true);
    expect(includesText('printer', 'scan')).toBe(false);
  });

  it('never matches nothing', () => {
    expect(includesText(null, 'a')).toBe(false);
    expect(includesText(undefined, 'a')).toBe(false);
    expect(includesText('', 'a')).toBe(false);
  });

  it('trims and lower-cases the query', () => {
    expect(normalizeQuery('  Atlas ')).toBe('atlas');
    expect(normalizeQuery('   ')).toBe('');
  });
});

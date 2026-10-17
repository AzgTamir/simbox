import { formatClockTime, initials, modelLabel, nameOf, namesOf, plural, restrictedText } from './format';

describe('format', () => {
  it('counts words', () => {
    expect(plural(1, 'device')).toBe('1 device');
    expect(plural(3, 'device')).toBe('3 devices');
  });

  it('names models and refs', () => {
    expect(modelLabel({ manufacturer: 'Dell', model: 'PowerEdge R650' })).toBe('Dell PowerEdge R650');
    expect(modelLabel(null)).toBe('No model');
    const list = [{ id: 'a', name: 'Atlas' }];
    expect(nameOf(list, 'a')).toBe('Atlas');
    expect(nameOf(list, null)).toBe('—');
    expect(namesOf(list, [])).toBe('—');
  });

  it('shows what a restricted item may show, never a name', () => {
    expect(
      restrictedText({
        id: 'x',
        kind: 'device' as never,
        owner: 'eli.k',
        centers: [{ id: 'c', name: 'Haifa' }],
        tags: [],
      }),
    ).toBe('eli.k · Haifa');
  });

  it('makes avatar letters', () => {
    expect(initials('noa.s')).toBe('NS');
    expect(initials('Noa Shalev')).toBe('NS');
  });

  it('shows a time as hours and minutes', () => {
    const text = formatClockTime(new Date(2026, 9, 18, 14, 5, 59).getTime());
    expect(text).toContain('05');
    expect(text).not.toContain('59');
  });
});

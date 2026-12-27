import { ObjectKind } from '@simbox/contracts';
import { EMPTY, formatClockTime, initials, modelLabel, nameOf, namesOf, plural, restrictedText } from './format';

const refs = [
  { id: 'a', name: 'Atlas' },
  { id: 'b', name: 'Borealis' },
];

describe('format', () => {
  it('counts words, with 0 as plural', () => {
    expect(plural(1, 'device')).toBe('1 device');
    expect(plural(3, 'device')).toBe('3 devices');
    expect(plural(0, 'result')).toBe('0 results');
  });

  it('names models', () => {
    expect(modelLabel({ manufacturer: 'Dell', model: 'PowerEdge R650' })).toBe('Dell PowerEdge R650');
    expect(modelLabel(null)).toBe('No model');
    expect(modelLabel(undefined)).toBe('No model');
  });

  it('names refs, with a dash for nothing or an id it does not know', () => {
    expect(nameOf(refs, 'a')).toBe('Atlas');
    expect(nameOf(refs, null)).toBe(EMPTY);
    expect(nameOf(refs, '')).toBe(EMPTY);
    expect(nameOf(refs, 'zzz')).toBe(EMPTY);
    expect(namesOf(refs, ['a', 'b'])).toBe('Atlas, Borealis');
    expect(namesOf(refs, ['a', 'zzz'])).toBe(`Atlas, ${EMPTY}`);
    expect(namesOf(refs, [])).toBe(EMPTY);
    expect(namesOf(refs, null)).toBe(EMPTY);
  });

  it('shows what a restricted item may show, never a name', () => {
    const hidden = {
      id: 'x',
      kind: ObjectKind.Device,
      owner: 'eli.k',
      centers: [{ id: 'c', name: 'Haifa' }],
      tags: [],
    };
    expect(restrictedText(hidden)).toBe('eli.k · Haifa');
    expect(restrictedText({ ...hidden, tags: [{ id: 't', name: 'gpu' }] })).toBe('eli.k · Haifa · gpu');
    expect(restrictedText({ ...hidden, owner: null, centers: [] })).toBe('');
  });

  it('makes avatar letters from any kind of name', () => {
    expect(initials('noa.s')).toBe('NS');
    expect(initials('Noa Shalev')).toBe('NS');
    expect(initials('noa')).toBe('N');
    expect(initials('noa_bat-el shalev')).toBe('NB');
    expect(initials('  ')).toBe('');
    expect(initials('')).toBe('');
  });

  it('shows a time as hours and minutes', () => {
    const text = formatClockTime(new Date(2026, 9, 18, 14, 5, 59).getTime());
    expect(text).toContain('05');
    expect(text).not.toContain('59');
  });
});

import { indexById, ownEntry } from './lookup';

describe('indexById', () => {
  it('finds items by id, and the last one wins for a repeated id', () => {
    const byId = indexById([
      { id: 'a', n: 1 },
      { id: 'b', n: 2 },
      { id: 'a', n: 3 },
    ]);
    expect(byId.get('b')?.n).toBe(2);
    expect(byId.get('a')?.n).toBe(3);
    expect(byId.get('zzz')).toBeUndefined();
    expect(indexById([]).size).toBe(0);
  });
});

describe('ownEntry', () => {
  it("reads a record's own keys only", () => {
    const labels: Record<string, string> = { device: 'Device' };
    expect(ownEntry(labels, 'device')).toBe('Device');
    expect(ownEntry(labels, 'pdu')).toBeUndefined();
    expect(ownEntry(labels, 'constructor')).toBeUndefined();
    expect(ownEntry(labels, 'toString')).toBeUndefined();
    expect(ownEntry(labels, '__proto__')).toBeUndefined();
  });
});

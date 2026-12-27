import { readStorage, removeStorage, writeStorage } from './safeStorage';

const blockStorage = () => {
  const blocked = () => {
    throw new Error('SecurityError');
  };
  jest.spyOn(Storage.prototype, 'getItem').mockImplementation(blocked);
  jest.spyOn(Storage.prototype, 'setItem').mockImplementation(blocked);
  jest.spyOn(Storage.prototype, 'removeItem').mockImplementation(blocked);
};

describe('safe storage', () => {
  it('reads, writes and removes local and session values', () => {
    expect(writeStorage('k', 'v')).toBe(true);
    expect(readStorage('k')).toBe('v');
    expect(readStorage('k', 'session')).toBeNull();
    writeStorage('k', 's', 'session');
    expect(sessionStorage.getItem('k')).toBe('s');
    removeStorage('k');
    expect(readStorage('k')).toBeNull();
  });

  it('never throws when the browser blocks storage', () => {
    blockStorage();
    expect(readStorage('k')).toBeNull();
    expect(writeStorage('k', 'v')).toBe(false);
    expect(() => removeStorage('k')).not.toThrow();
  });
});

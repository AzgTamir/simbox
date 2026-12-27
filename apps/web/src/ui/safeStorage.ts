// Browsers can block storage (privacy modes, iframes); SimBox then keeps the value for this visit only.

type StorageKind = 'local' | 'session';

const storage = (kind: StorageKind): Storage => (kind === 'session' ? sessionStorage : localStorage);

export function readStorage(key: string, kind: StorageKind = 'local'): string | null {
  try {
    return storage(kind).getItem(key);
  } catch {
    return null;
  }
}

/** False when the browser refused to store it. */
export function writeStorage(key: string, value: string, kind: StorageKind = 'local'): boolean {
  try {
    storage(kind).setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeStorage(key: string, kind: StorageKind = 'local'): void {
  try {
    storage(kind).removeItem(key);
  } catch {
    // nothing stored
  }
}

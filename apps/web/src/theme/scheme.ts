import { readStorage, writeStorage } from '../ui/safeStorage';
import { type Scheme } from './theme';

export const SCHEME_KEY = 'simbox.scheme';
export const DARK_QUERY = '(prefers-color-scheme: dark)';

export function savedScheme(): Scheme | null {
  const saved = readStorage(SCHEME_KEY);
  return saved === 'light' || saved === 'dark' ? saved : null;
}

export function saveScheme(scheme: Scheme): void {
  writeStorage(SCHEME_KEY, scheme);
}

export function systemScheme(): Scheme {
  return typeof matchMedia === 'function' && matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
}

/** Marks the page with the scheme in use, for tools and tests. */
export function applyScheme(scheme: Scheme): void {
  document.documentElement.setAttribute('data-theme', scheme);
}

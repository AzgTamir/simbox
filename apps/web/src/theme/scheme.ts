import { type Scheme } from './theme';

/** Light / dark is the one thing users choose. Kept per browser. */
export const SCHEME_KEY = 'simbox.scheme';

export function savedScheme(): Scheme | null {
  try {
    const v = localStorage.getItem(SCHEME_KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null;
  }
}

export function saveScheme(scheme: Scheme): void {
  try {
    localStorage.setItem(SCHEME_KEY, scheme);
  } catch {
    /* storage blocked: the choice lasts for this visit */
  }
}

export function systemScheme(): Scheme {
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** Marks the page with the scheme in use (for tools and tests; the stylesheet's variables come from the theme). */
export function applyScheme(scheme: Scheme): void {
  document.documentElement.setAttribute('data-theme', scheme);
}

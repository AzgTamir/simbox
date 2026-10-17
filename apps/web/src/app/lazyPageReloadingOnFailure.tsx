import { type ComponentType, lazy } from 'react';
import { registerFailedPageReset } from '../ui/failedLazyPages';

/** Set (in sessionStorage) just before the one automatic reload, so a chunk that stays missing can't loop. */
export const RELOADED_AFTER_MISSING_CHUNK_KEY = 'simbox:chunk-reload';

/** The browser's words for "the file for this page isn't there": after a deploy the old hashed chunks are gone (404). */
export function isChunkLoadError(error: unknown): boolean {
  const text = error instanceof Error ? `${error.name} ${error.message}` : String(error);
  return /dynamically imported module|importing a module script failed|ChunkLoadError|Loading chunk|error loading/i.test(
    text,
  );
}

/**
 * Reloads the page once so it picks up the new release. Returns false when it already did that (flag set) or when
 * sessionStorage can't be used (then there is no way to prevent a loop, so it doesn't reload at all).
 */
function reloadPageOnce(reload: () => void): boolean {
  try {
    if (sessionStorage.getItem(RELOADED_AFTER_MISSING_CHUNK_KEY)) return false;
    sessionStorage.setItem(RELOADED_AFTER_MISSING_CHUNK_KEY, String(Date.now()));
  } catch {
    return false;
  }
  reload();
  return true;
}

const clearReloadedFlag = () => {
  try {
    sessionStorage.removeItem(RELOADED_AFTER_MISSING_CHUNK_KEY);
  } catch {
    /* no storage: nothing to clear */
  }
};

/**
 * A page that downloads when it is first opened. React remembers a failed lazy import for good, so "Try again" on the
 * same `lazy()` would throw the same error forever. Instead:
 * - a missing chunk (new release) reloads the page once, to get the new files;
 * - any other failure builds a fresh `lazy()`, so the next render (Try again) really asks again.
 */
export function lazyPageReloadingOnFailure<T extends Record<string, ComponentType>>(
  load: () => Promise<T>,
  name: keyof T & string,
  reload: () => void = () => window.location.reload(),
): ComponentType {
  const createLazyComponent = () =>
    lazy(async (): Promise<{ default: ComponentType }> => {
      try {
        const component = (await load())[name];
        clearReloadedFlag();
        return { default: component };
      } catch (error) {
        registerFailedPageReset(() => (currentLazyComponent = createLazyComponent())); // the boundary's Try again runs this
        if (isChunkLoadError(error) && reloadPageOnce(reload)) return new Promise<never>(() => undefined); // page is reloading
        throw error;
      }
    });
  let currentLazyComponent = createLazyComponent();
  return function LazyPage() {
    const Page = currentLazyComponent;
    return <Page />;
  };
}

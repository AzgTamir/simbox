import { type ComponentType, lazy } from 'react';
import { removeStorage } from '../ui/safeStorage';
import { registerFailedPageReset } from './failedLazyPages';

/** Set in sessionStorage just before the one automatic reload, so a chunk that stays missing can't loop. */
export const RELOADED_AFTER_MISSING_CHUNK_KEY = 'simbox:chunk-reload';

/** The browsers' words for "this page's file isn't there": after a deploy, the old hashed chunks are gone. */
export function isChunkLoadError(error: unknown): boolean {
  const text = error instanceof Error ? `${error.name} ${error.message}` : String(error);
  return /dynamically imported module|importing a module script failed|ChunkLoadError|Loading chunk|error loading/i.test(
    text,
  );
}

/** False when it already reloaded, or when sessionStorage is unusable (then nothing could stop a reload loop). */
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

/**
 * A page that downloads when first opened. A missing chunk (a new release) reloads the page once to get the new
 * files; any other failure builds a fresh `lazy()`, so "Try again" really asks again.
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
        removeStorage(RELOADED_AFTER_MISSING_CHUNK_KEY, 'session');
        return { default: component };
      } catch (error) {
        registerFailedPageReset(() => (currentLazyComponent = createLazyComponent()));
        if (isChunkLoadError(error) && reloadPageOnce(reload)) return new Promise<never>(() => undefined);
        throw error;
      }
    });
  let currentLazyComponent = createLazyComponent();
  return function LazyPage() {
    const Page = currentLazyComponent;
    return <Page />;
  };
}

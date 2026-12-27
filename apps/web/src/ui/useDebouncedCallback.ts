import { useCallback, useEffect, useRef } from 'react';
import { useLatestRef } from './useLatestRef';

/** `run(...)` calls the latest `fn` once calls have stopped for `ms`. `cancel()` and unmounting drop a pending call. */
export function useDebouncedCallback<A extends unknown[]>(fn: (...args: A) => void, ms: number) {
  const latestFn = useLatestRef(fn);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancel = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  }, []);

  const run = useCallback(
    (...args: A) => {
      cancel();
      timer.current = setTimeout(() => {
        timer.current = null;
        latestFn.current(...args);
      }, ms);
    },
    [cancel, latestFn, ms],
  );

  useEffect(() => {
    return cancel;
  }, [cancel]);

  return { run, cancel };
}

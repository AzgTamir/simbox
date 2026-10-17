import { useCallback, useEffect, useRef } from 'react';
import { useLatestRef } from './useLatestRef';

/**
 * `run(...)` calls `fn` once the calls have stopped for `ms`. Always calls the most recently passed `fn`.
 * `cancel()` drops a pending call; unmounting does too.
 */
export function useDebouncedCallback<A extends unknown[]>(fn: (...args: A) => void, ms: number) {
  const latestFunctionRef = useLatestRef(fn);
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
        latestFunctionRef.current(...args);
      }, ms);
    },
    [cancel, latestFunctionRef, ms],
  );

  useEffect(() => {
    return cancel;
  }, [cancel]);

  return { run, cancel };
}

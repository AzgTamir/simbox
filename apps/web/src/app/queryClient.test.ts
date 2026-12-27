import { onlineManager, QueryObserver } from '@tanstack/react-query';
import { waitFor } from '@testing-library/react';
import { pollWhileVisible, REFRESH_INTERVAL_MS } from '../api/refetchPolicy';
import { useFakeTimers } from '../test/fakeTimers';
import { createQueryClient } from './queryClient';

/** Watches one query the way a mounted component would; `stopWatching` is the component unmounting. */
function watchQuery(queryFn: () => Promise<string>) {
  const client = createQueryClient();
  client.mount(); // what QueryClientProvider does: listen for focus and reconnect
  const observer = new QueryObserver(client, { queryKey: ['thing'], queryFn });
  const stopObserving = observer.subscribe(() => undefined);
  const stopWatching = () => {
    stopObserving();
    client.unmount();
  };
  return { client, observer, stopWatching };
}

const down = () => Promise.reject(new Error('down'));

describe('query client', () => {
  afterEach(() => {
    onlineManager.setOnline(true);
  });

  it('refetches on window focus (the lab can change outside the UI)', () => {
    const opts = createQueryClient().getDefaultOptions().queries;
    expect(opts?.refetchOnWindowFocus).not.toBe(false);
  });

  it('refetches when the connection comes back', async () => {
    const queryFn = jest.fn().mockResolvedValue('same');
    expect(createQueryClient().getDefaultOptions().queries?.refetchOnReconnect).toBe(true);
    const { stopWatching } = watchQuery(queryFn);
    await waitFor(() => expect(queryFn).toHaveBeenCalledTimes(1));

    onlineManager.setOnline(false);
    onlineManager.setOnline(true);
    await waitFor(() => expect(queryFn).toHaveBeenCalledTimes(2));
    stopWatching();
  });

  it('polls views that can go stale every 30 s, never in a background tab', () => {
    expect(REFRESH_INTERVAL_MS).toBe(30_000);
    expect(pollWhileVisible).toEqual({ refetchInterval: 30_000, refetchIntervalInBackground: false });
  });

  describe('retry after a failed refresh', () => {
    it('retries every 30 s while the refresh keeps failing, keeps the old data, and stops once it works', async () => {
      useFakeTimers();
      const queryFn = jest
        .fn<Promise<string>, []>()
        .mockResolvedValueOnce('old')
        .mockImplementationOnce(down)
        .mockImplementationOnce(down)
        .mockResolvedValue('new');
      const { client, observer, stopWatching } = watchQuery(queryFn);
      await jest.advanceTimersByTimeAsync(0);
      expect(observer.getCurrentResult().data).toBe('old');

      await jest.advanceTimersByTimeAsync(120_000);
      expect(queryFn).toHaveBeenCalledTimes(1); // healthy: not polled

      void client.refetchQueries(); // e.g. the tab regained focus
      await jest.advanceTimersByTimeAsync(0);
      expect(queryFn).toHaveBeenCalledTimes(2);
      expect(observer.getCurrentResult()).toMatchObject({ isError: true, data: 'old' });

      await jest.advanceTimersByTimeAsync(30_000);
      expect(queryFn).toHaveBeenCalledTimes(3);
      expect(observer.getCurrentResult()).toMatchObject({ isError: true, data: 'old' });

      await jest.advanceTimersByTimeAsync(30_000);
      expect(queryFn).toHaveBeenCalledTimes(4);
      expect(observer.getCurrentResult()).toMatchObject({ isError: false, data: 'new' });

      await jest.advanceTimersByTimeAsync(120_000);
      expect(queryFn).toHaveBeenCalledTimes(4); // stopped
      stopWatching();
    });

    it('does not retry a first load that failed (that shows "Try again" instead)', async () => {
      useFakeTimers();
      const queryFn = jest.fn<Promise<string>, []>().mockImplementation(down);
      const { observer, stopWatching } = watchQuery(queryFn);
      await jest.advanceTimersByTimeAsync(120_000);
      expect(observer.getCurrentResult()).toMatchObject({ isError: true, data: undefined });
      expect(queryFn).toHaveBeenCalledTimes(1);
      stopWatching();
    });

    it('stops retrying when the component goes away', async () => {
      useFakeTimers();
      const queryFn = jest.fn<Promise<string>, []>().mockResolvedValueOnce('old').mockImplementation(down);
      const { client, stopWatching } = watchQuery(queryFn);
      await jest.advanceTimersByTimeAsync(0);
      void client.refetchQueries();
      await jest.advanceTimersByTimeAsync(0);
      expect(queryFn).toHaveBeenCalledTimes(2);

      stopWatching();
      await jest.advanceTimersByTimeAsync(120_000);
      expect(queryFn).toHaveBeenCalledTimes(2);
    });
  });
});

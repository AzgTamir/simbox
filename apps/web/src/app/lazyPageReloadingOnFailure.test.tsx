import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Suspense } from 'react';
import { ErrorBoundary } from '../ui/ErrorBoundary';
import { ToastProvider } from '../ui/toasts/ToastProvider';
import { resetFailedPages } from './failedLazyPages';
import {
  isChunkLoadError,
  lazyPageReloadingOnFailure,
  RELOADED_AFTER_MISSING_CHUNK_KEY,
} from './lazyPageReloadingOnFailure';

const Hello = () => <p>hello page</p>;
const chunkError = () => new TypeError('Failed to fetch dynamically imported module: /assets/Page-abc123.js');

function show(load: () => Promise<{ Hello: typeof Hello }>, reload = jest.fn()) {
  const Page = lazyPageReloadingOnFailure(load, 'Hello', reload);
  render(
    <ToastProvider>
      <ErrorBoundary title="this page" resetKey="/p" onReset={resetFailedPages}>
        <Suspense fallback={<p>loading</p>}>
          <Page />
        </Suspense>
      </ErrorBoundary>
    </ToastProvider>,
  );
  return reload;
}

describe('lazyPageReloadingOnFailure', () => {
  beforeEach(() => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it("recognises the browsers' words for a missing chunk", () => {
    expect(isChunkLoadError(chunkError())).toBe(true);
    expect(isChunkLoadError(new TypeError('error loading dynamically imported module'))).toBe(true);
    expect(isChunkLoadError(new TypeError('Importing a module script failed.'))).toBe(true);
    expect(isChunkLoadError(new Error('boom'))).toBe(false);
  });

  it('also recognises a chunk error that is not an Error object, and webpack-style names', () => {
    expect(isChunkLoadError('Loading chunk 7 failed.')).toBe(true);
    expect(isChunkLoadError(Object.assign(new Error('x'), { name: 'ChunkLoadError' }))).toBe(true);
    expect(isChunkLoadError(null)).toBe(false);
  });

  it('Try again asks for the page again instead of replaying the failed import', async () => {
    const load = jest.fn().mockRejectedValueOnce(new Error('boom')).mockResolvedValue({ Hello });
    show(load);
    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('hello page')).toBeInTheDocument();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('reloads the page once when the chunk is gone (a new release), and sets the guard', async () => {
    const reload = show(() => Promise.reject(chunkError()));
    await waitFor(() => expect(reload).toHaveBeenCalledTimes(1));
    expect(sessionStorage.getItem(RELOADED_AFTER_MISSING_CHUNK_KEY)).not.toBeNull();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('does not reload again when it already did: it shows the error, and Try again can recover', async () => {
    sessionStorage.setItem(RELOADED_AFTER_MISSING_CHUNK_KEY, '1');
    const load = jest.fn().mockRejectedValueOnce(chunkError()).mockResolvedValue({ Hello });
    const reload = show(load);
    await userEvent.click(await screen.findByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('hello page')).toBeInTheDocument();
    expect(reload).not.toHaveBeenCalled();
    expect(sessionStorage.getItem(RELOADED_AFTER_MISSING_CHUNK_KEY)).toBeNull();
  });

  it('does not reload when sessionStorage is unusable (no way to stop a loop)', async () => {
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    const reload = show(() => Promise.reject(chunkError()));
    expect(await screen.findByRole('button', { name: 'Try again' })).toBeInTheDocument();
    expect(reload).not.toHaveBeenCalled();
  });
});

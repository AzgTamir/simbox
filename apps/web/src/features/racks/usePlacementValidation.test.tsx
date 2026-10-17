import { ObjectKind, RackFace } from '@simbox/contracts';
import { act, renderHook } from '@testing-library/react';
import { ApiRequestError } from '../../api/api-error';
import * as queries from '../../api/rack-elevations.queries';
import { R01 } from '../../test/fixtures';
import { type PlaceSubject } from './subject';
import { VALIDATION_DEBOUNCE_MS, CACHED_REFUSAL_EXPIRY_MS, usePlacementValidation } from './usePlacementValidation';

const atlas03: PlaceSubject = {
  kind: ObjectKind.Device,
  id: 'd3',
  name: 'sim-atlas-03',
  h: 2,
  isFullDepth: true,
  connectionCount: 0,
  hardwareModelId: 'm1',
  from: R01.items[0].elevation,
};
const floating: PlaceSubject = { ...atlas03, id: 'd5', hardwareModelId: null, from: null };

const spot = (lowU: number, rackId = 'k1', face: RackFace = RackFace.Front) => ({ rackId, lowU, face });

type ValidatePlacement = typeof queries.validatePlacement;
type Answer = Awaited<ReturnType<ValidatePlacement>>;

/**
 * A validation the test answers by hand, so it can see requests in flight and cancelled.
 * `ignoreAbort`: like a request that already left the browser, it keeps going and may still answer after being
 * aborted, so only the hook's own "is this still the spot?" guard can keep that answer off the screen.
 */
function mockValidatePlacement({ ignoreAbort = false } = {}) {
  const calls: {
    body: Parameters<ValidatePlacement>[0];
    signal?: AbortSignal;
    answer: (a: Answer) => void;
    fail: (e: unknown) => void;
  }[] = [];
  vi.spyOn(queries, 'validatePlacement').mockImplementation(
    (body, signal) =>
      new Promise<Answer>((resolve, reject) => {
        calls.push({ body, signal, answer: resolve, fail: reject });
        if (!ignoreAbort) signal?.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')));
      }),
  );
  return calls;
}

const wait = (ms = VALIDATION_DEBOUNCE_MS) => act(() => vi.advanceTimersByTimeAsync(ms));

const apiError = (status: number, message: string) =>
  new ApiRequestError({ status, code: 'X', message, requestId: 'r', method: 'POST', path: '/x' });

describe('usePlacementValidation', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('is neutral while the API is asked, then shows its result', async () => {
    const calls = mockValidatePlacement();
    const { result } = renderHook(() => usePlacementValidation());
    expect(result.current.validationResult).toBeNull();

    act(() => result.current.requestValidation(atlas03, spot(31)));
    expect(result.current.validationResult).toEqual({ kind: 'pending' });
    expect(calls).toHaveLength(0);

    await wait();
    expect(calls).toHaveLength(1);
    // Same fields as a place: the model is known, so no height is sent.
    expect(calls[0].body).toEqual({
      objectKind: ObjectKind.Device,
      objectId: 'd3',
      rackId: 'k1',
      uPosition: 31,
      face: RackFace.Front,
    });
    await act(async () => calls[0].answer({ ok: false, same: false, reason: 'U32 is taken by sim-atlas-01.' }));
    expect(result.current.validationResult).toEqual({
      kind: 'refusedWithReason',
      reason: 'U32 is taken by sim-atlas-01.',
    });
    expect(result.current.resultForDrop()).toEqual({
      kind: 'refusedWithReason',
      reason: 'U32 is taken by sim-atlas-01.',
    });
  });

  it('sends the height only for an item without a hardware model', async () => {
    const calls = mockValidatePlacement();
    const { result } = renderHook(() => usePlacementValidation());
    act(() => result.current.requestValidation(floating, spot(5)));
    await wait();
    expect(calls[0].body).toMatchObject({ objectId: 'd5', uHeight: 2 });
  });

  it('reads "Current spot" as same, not as a refusal', async () => {
    const calls = mockValidatePlacement();
    const { result } = renderHook(() => usePlacementValidation());
    act(() => result.current.requestValidation(atlas03, spot(33)));
    await wait();
    await act(async () => calls[0].answer({ ok: false, same: true, reason: 'Current spot' }));
    expect(result.current.validationResult).toEqual({ kind: 'alreadyHere' });
  });

  it('asks nothing while the pointer keeps moving, and once for the spot it rests on', async () => {
    const calls = mockValidatePlacement();
    const { result } = renderHook(() => usePlacementValidation());
    act(() => result.current.requestValidation(atlas03, spot(10)));
    await wait(VALIDATION_DEBOUNCE_MS - 20);
    act(() => result.current.requestValidation(atlas03, spot(11)));
    await wait(VALIDATION_DEBOUNCE_MS - 20);
    act(() => result.current.requestValidation(atlas03, spot(12)));
    expect(calls).toHaveLength(0);
    await wait(VALIDATION_DEBOUNCE_MS);
    expect(calls.map((c) => c.body.uPosition)).toEqual([12]);
  });

  it('does not ask twice for the same spot', async () => {
    const calls = mockValidatePlacement();
    const { result } = renderHook(() => usePlacementValidation());
    act(() => result.current.requestValidation(atlas03, spot(10)));
    act(() => result.current.requestValidation(atlas03, spot(10)));
    await wait();
    act(() => result.current.requestValidation(atlas03, spot(10)));
    await wait();
    expect(calls).toHaveLength(1);
  });

  it('cancels the request for a spot the pointer left, and ignores its answer', async () => {
    const calls = mockValidatePlacement();
    const { result } = renderHook(() => usePlacementValidation());
    act(() => result.current.requestValidation(atlas03, spot(10)));
    await wait();
    expect(calls[0].signal?.aborted).toBe(false);

    act(() => result.current.requestValidation(atlas03, spot(20)));
    expect(calls[0].signal?.aborted).toBe(true);
    await wait();
    await act(async () => calls[1].answer({ ok: true }));
    expect(result.current.validationResult).toEqual({ kind: 'accepted' });

    // A late answer for the old spot must not repaint.
    await act(async () => calls[0].answer({ ok: false, same: false, reason: 'old' }));
    expect(result.current.validationResult).toEqual({ kind: 'accepted' });
  });

  it('ignores a late answer for the old spot even when the request could not be cancelled', async () => {
    const calls = mockValidatePlacement({ ignoreAbort: true });
    const { result } = renderHook(() => usePlacementValidation());
    act(() => result.current.requestValidation(atlas03, spot(10)));
    await wait();
    act(() => result.current.requestValidation(atlas03, spot(20)));
    await wait();
    await act(async () => calls[1].answer({ ok: true }));
    expect(result.current.validationResult).toEqual({ kind: 'accepted' });

    await act(async () => calls[0].answer({ ok: false, same: false, reason: 'old' }));
    expect(result.current.validationResult).toEqual({ kind: 'accepted' });
    expect(result.current.resultForDrop()).toEqual({ kind: 'accepted' });

    // And it was not remembered for the old spot either.
    act(() => result.current.requestValidation(atlas03, spot(10)));
    expect(result.current.validationResult).toEqual({ kind: 'pending' });
  });

  it('trusts a remembered refusal only for a few seconds, then asks again and lets the drop through', async () => {
    const calls = mockValidatePlacement();
    const { result } = renderHook(() => usePlacementValidation());
    act(() => result.current.requestValidation(atlas03, spot(10)));
    await wait();
    await act(async () => calls[0].answer({ ok: false, same: false, reason: 'U10 is taken.' }));
    expect(result.current.resultForDrop()).toEqual({ kind: 'refusedWithReason', reason: 'U10 is taken.' });

    await wait(CACHED_REFUSAL_EXPIRY_MS - 200);
    expect(result.current.resultForDrop()).toEqual({ kind: 'refusedWithReason', reason: 'U10 is taken.' });
    await wait(400);
    // Too old to block a drop: unknown, so the request goes to the API.
    expect(result.current.resultForDrop()).toBeNull();

    // Coming back to the spot asks again instead of replaying the old refusal.
    act(() => result.current.requestValidation(atlas03, spot(20)));
    act(() => result.current.requestValidation(atlas03, spot(10)));
    expect(result.current.validationResult).toEqual({ kind: 'pending' });
    await wait();
    expect(calls).toHaveLength(2);
  });

  it('expires a remembered "same" the same way, but keeps "ok" for the whole drag', async () => {
    const calls = mockValidatePlacement();
    const { result } = renderHook(() => usePlacementValidation());
    act(() => result.current.requestValidation(atlas03, spot(33)));
    await wait();
    await act(async () => calls[0].answer({ ok: false, same: true, reason: 'Current spot' }));
    act(() => result.current.requestValidation(atlas03, spot(10)));
    await wait();
    await act(async () => calls[1].answer({ ok: true }));

    await wait(CACHED_REFUSAL_EXPIRY_MS + 100);
    expect(result.current.resultForDrop()).toEqual({ kind: 'accepted' });
    act(() => result.current.requestValidation(atlas03, spot(33)));
    expect(result.current.validationResult).toEqual({ kind: 'pending' });
    act(() => result.current.requestValidation(atlas03, spot(10)));
    expect(result.current.validationResult).toEqual({ kind: 'accepted' });
  });

  it('remembers answers for the rest of the drag, and forgets them on reset', async () => {
    const calls = mockValidatePlacement();
    const { result } = renderHook(() => usePlacementValidation());
    act(() => result.current.requestValidation(atlas03, spot(10)));
    await wait();
    await act(async () => calls[0].answer({ ok: true }));
    act(() => result.current.requestValidation(atlas03, spot(20)));
    act(() => result.current.requestValidation(atlas03, spot(10)));
    expect(result.current.validationResult).toEqual({ kind: 'accepted' });
    await wait();
    expect(calls).toHaveLength(1);

    act(() => result.current.resetValidation());
    expect(result.current.validationResult).toBeNull();
    act(() => result.current.requestValidation(atlas03, spot(10)));
    await wait();
    expect(calls).toHaveLength(2);
  });

  it('clears the validationResult when the pointer leaves the racks', async () => {
    const calls = mockValidatePlacement();
    const { result } = renderHook(() => usePlacementValidation());
    act(() => result.current.requestValidation(atlas03, spot(10)));
    act(() => result.current.requestValidation(atlas03, null));
    expect(result.current.validationResult).toBeNull();
    await wait();
    expect(calls).toHaveLength(0);
  });

  it('shows the API words for a spot it refuses to read, and stays neutral when the validation fails', async () => {
    const calls = mockValidatePlacement();
    const { result } = renderHook(() => usePlacementValidation());
    act(() => result.current.requestValidation(atlas03, spot(0)));
    await wait();
    await act(async () => calls[0].fail(apiError(400, 'Pick a U.')));
    expect(result.current.validationResult).toEqual({ kind: 'refusedWithReason', reason: 'Pick a U.' });

    act(() => result.current.requestValidation(atlas03, spot(5)));
    await wait();
    await act(async () => calls[1].fail(apiError(0, "Can't reach SimBox.")));
    expect(result.current.validationResult).toEqual({ kind: 'unavailable' });

    // A failed validation is not remembered: the next visit asks again.
    act(() => result.current.requestValidation(atlas03, spot(6)));
    act(() => result.current.requestValidation(atlas03, spot(5)));
    await wait();
    expect(calls).toHaveLength(3);
  });

  it('cancels what is in flight when it unmounts', async () => {
    const calls = mockValidatePlacement();
    const { result, unmount } = renderHook(() => usePlacementValidation());
    act(() => result.current.requestValidation(atlas03, spot(10)));
    await wait();
    unmount();
    expect(calls[0].signal?.aborted).toBe(true);
  });
});

/** Fake clocks that leave promises alone, so TanStack Query and React still settle. */
export const useFakeTimers = (config: { now?: number; advanceTimers?: boolean } = {}) =>
  jest.useFakeTimers({ doNotFake: ['nextTick', 'queueMicrotask'], ...config });

import { AsyncLocalStorage } from 'node:async_hooks';

interface RequestStore {
  requestId: string;
  /** The caller's SIMS JWT, from `Authorization: Bearer` or the SIMS cookie. */
  token: string | null;
  /** Values worked out once per request (e.g. SIMS `me`). */
  memo?: Map<string, unknown>;
}

const storage = new AsyncLocalStorage<RequestStore>();

/** Per-request values that SIMS clients need (the JWT to forward) without passing them through every service. */
export const RequestContext = {
  run<T>(store: RequestStore, fn: () => T): T {
    return storage.run(store, fn);
  },
  token(): string | null {
    return storage.getStore()?.token ?? null;
  },
  requestId(): string {
    return storage.getStore()?.requestId ?? 'req_none';
  },
  /** Runs `make` once per request and key; later calls in the same request get the same value. */
  memo<T>(key: string, make: () => T): T {
    const store = storage.getStore();
    if (!store) return make();
    store.memo ??= new Map();
    if (!store.memo.has(key)) store.memo.set(key, make());
    return store.memo.get(key) as T;
  },
};

import { readStorage, removeStorage, writeStorage } from '../ui/safeStorage';

/** The SIMS JWT, sent as a Bearer token. If storage is blocked, the API's cookie still carries the session. */
export const TOKEN_KEY = 'simbox.token';

export const getToken = (): string | null => readStorage(TOKEN_KEY);

export const setToken = (token: string): void => void writeStorage(TOKEN_KEY, token);

export const clearToken = (): void => removeStorage(TOKEN_KEY);

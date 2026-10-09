import { randomUUID } from 'node:crypto';

export const newId = (): string => randomUUID();

/** SIMS stores dates as ISO; the prototype shows the day only. */
export const today = (): string => new Date().toISOString().slice(0, 10);

/** Never hand out the store's own objects. */
export const copy = <T>(value: T): T => structuredClone(value);

export const sameName = (a: string, b: string): boolean => a.trim().toLowerCase() === b.trim().toLowerCase();

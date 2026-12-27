/** A Map from id to item, for lookups inside a list render. */
export const indexById = <T extends { id: string }>(items: readonly T[]): Map<string, T> =>
  new Map(items.map((item) => [item.id, item]));

/** `record[key]` for keys from outside (the API, the address), ignoring Object.prototype ("constructor", …). */
export const ownEntry = <V>(record: Readonly<Record<string, V>>, key: string): V | undefined =>
  Object.hasOwn(record, key) ? record[key] : undefined;

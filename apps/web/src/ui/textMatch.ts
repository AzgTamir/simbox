/** Case-insensitive "contains" for search boxes. `query` must already be trimmed and lower-cased. */
export const includesText = (value: string | null | undefined, query: string): boolean =>
  !!value && value.toLowerCase().includes(query);

export const normalizeQuery = (query: string): string => query.trim().toLowerCase();

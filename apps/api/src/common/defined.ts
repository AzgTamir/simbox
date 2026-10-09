/**
 * Drops keys whose value is undefined. DTO instances carry every declared field (ES2022 class fields),
 * so a patch must lose the ones the caller didn't send before it's applied or forwarded.
 */
export const definedOnly = <T extends object>(value: T): Partial<T> =>
  Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as Partial<T>;

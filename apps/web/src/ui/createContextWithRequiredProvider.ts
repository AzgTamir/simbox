import { createContext, useContext } from 'react';

/**
 * A context that must have its provider above it. Returns the provider component and a hook that throws
 * "useX needs <XProvider>" instead of handing back null, so callers never check for it.
 */
export function createContextWithRequiredProvider<T>(hookName: string, providerName: string) {
  const Context = createContext<T | null>(null);
  function useRequired(): T {
    const value = useContext(Context);
    if (value === null) throw new Error(`${hookName} needs <${providerName}>`);
    return value;
  }
  return [Context.Provider, useRequired] as const;
}

import { createContext, useContext } from 'react';

/** A context whose hook throws "useX needs <XProvider>" instead of returning null, so callers never check. */
export function createContextWithRequiredProvider<T>(hookName: string, providerName: string) {
  const Context = createContext<T | null>(null);
  function useRequired(): T {
    const value = useContext(Context);
    if (value === null) throw new Error(`${hookName} needs <${providerName}>`);
    return value;
  }
  return [Context.Provider, useRequired] as const;
}

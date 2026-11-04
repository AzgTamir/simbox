import { type ReferenceDto } from '@simbox/contracts';
import { createContext, type ReactNode, useContext, useMemo } from 'react';
import { useReferenceQuery } from '../api/reference.queries';

/** What every page needs before it can draw: the lookup lists. */
export interface Lab {
  ref: ReferenceDto;
}

const LabContext = createContext<Lab | null>(null);

export function LabProvider({ children }: { children: ReactNode }) {
  const ref = useReferenceQuery().data;
  const lab = useMemo(() => (ref ? { ref } : null), [ref]);
  return <LabContext.Provider value={lab}>{children}</LabContext.Provider>;
}

/** Null until the lookups have loaded. */
export const useLabMaybe = (): Lab | null => useContext(LabContext);

/** For pages and dialogs: the shell only draws them once the lab has loaded. */
export function useLab(): Lab {
  const lab = useContext(LabContext);
  if (!lab) throw new Error('useLab: the shell draws pages only after the lookups load');
  return lab;
}

import { type CapabilitiesDto, type ReferenceDto } from '@simbox/contracts';
import { createContext, type ReactNode, useContext, useMemo } from 'react';
import { useCapabilitiesQuery } from '../api/capabilities.queries';
import { useReferenceQuery } from '../api/reference.queries';

/** What every page needs before it can draw: what you may do, and the lookup lists. */
export interface Lab {
  caps: CapabilitiesDto;
  ref: ReferenceDto;
}

const LabContext = createContext<Lab | null>(null);

export function LabProvider({ children }: { children: ReactNode }) {
  const caps = useCapabilitiesQuery().data;
  const ref = useReferenceQuery().data;
  const lab = useMemo(() => (caps && ref ? { caps, ref } : null), [caps, ref]);
  return <LabContext.Provider value={lab}>{children}</LabContext.Provider>;
}

/** Null until capabilities and lookups have loaded. */
export const useLabMaybe = (): Lab | null => useContext(LabContext);

/** For pages and dialogs: the shell only draws them once the lab has loaded. */
export function useLab(): Lab {
  const lab = useContext(LabContext);
  if (!lab) throw new Error('useLab: the shell draws pages only after capabilities and lookups load');
  return lab;
}
